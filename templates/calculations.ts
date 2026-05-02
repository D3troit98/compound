// lib/calculations.ts — All financial math for the interest calculator

export interface DepositEntry {
  id: string
  date: string // YYYY-MM-DD
  amount: number
  label?: string
}

export interface DailyRow {
  date: string
  principal: number
  dailyInterest: number
  cumulativeInterest: number
  deposit?: number
  isMonthEnd?: boolean
  isPeriodStart?: boolean
}

export interface MonthlyRow {
  month: string // "2026-04"
  label: string // "April 2026"
  startPrincipal: number
  deposit: number
  interestEarned: number
  endPrincipal: number
  dailyAvg: number
  cumulativeInterest: number
}

export interface ProjectionRow {
  month: string
  label: string
  principal: number
  monthlyInterest: number
  dailyInterest: number
  deposit: number
  cumulativeInterest: number
}

export interface ScenarioResult {
  label: string
  deposit: number
  finalPrincipal: number
  finalDailyInterest: number
  totalInterestEarned: number
  monthsToTarget: number | null
  months: ProjectionRow[]
}

// Core: daily interest
export function dailyInterest(principal: number, annualRate: number): number {
  return (principal * annualRate) / 365
}

// Core: monthly interest (actual days in month approximation)
export function monthlyInterest(principal: number, annualRate: number, daysInMonth = 30): number {
  return (principal * annualRate * daysInMonth) / 365
}

// Format currency
export function fmtCurrency(n: number, decimals = 2): string {
  return new Intl.NumberFormat('en-NG', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n)
}

// Format short (1.2M, 500k)
export function fmtShort(n: number): string {
  if (n >= 1_000_000) return `₦${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000) return `₦${(n / 1_000).toFixed(1)}k`
  return `₦${n.toFixed(2)}`
}

// Days in a month
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

// Generate monthly projection rows
export function generateProjection(
  startPrincipal: number,
  annualRate: number,
  deposits: { month: number; amount: number }[], // month index 0 = first month
  numMonths: number
): ProjectionRow[] {
  const rows: ProjectionRow[] = []
  let principal = startPrincipal
  let cumInterest = 0
  const now = new Date()
  const startYear = now.getFullYear()
  const startMonth = now.getMonth() // 0-indexed

  for (let i = 0; i < numMonths; i++) {
    const date = new Date(startYear, startMonth + i, 1)
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const days = daysInMonth(year, month)
    const interest = (principal * annualRate * days) / 365
    const deposit = deposits.find((d) => d.month === i)?.amount ?? 0
    cumInterest += interest

    rows.push({
      month: `${year}-${String(month).padStart(2, '0')}`,
      label: date.toLocaleDateString('en-NG', { month: 'long', year: 'numeric' }),
      principal,
      monthlyInterest: interest,
      dailyInterest: dailyInterest(principal, annualRate),
      deposit,
      cumulativeInterest: cumInterest,
    })

    principal += interest + deposit
  }

  return rows
}

// Generate scenario comparison
export function generateScenarios(
  startPrincipal: number,
  annualRate: number,
  firstMonthDeposit: number,
  recurringDeposit: number,
  numMonths: number,
  targetDailyInterest: number
): ScenarioResult[] {
  const scenarios = [
    { label: 'No deposits', firstDeposit: 0, recurring: 0 },
    { label: `+₦${fmtCurrency(firstMonthDeposit, 0)} then nothing`, firstDeposit: firstMonthDeposit, recurring: 0 },
    { label: `+₦${fmtCurrency(firstMonthDeposit, 0)} then +₦${fmtCurrency(recurringDeposit, 0)}/mo`, firstDeposit: firstMonthDeposit, recurring: recurringDeposit },
  ]

  return scenarios.map(({ label, firstDeposit, recurring }) => {
    const deposits = Array.from({ length: numMonths }, (_, i) => ({
      month: i,
      amount: i === 0 ? firstDeposit : recurring,
    }))
    const months = generateProjection(startPrincipal, annualRate, deposits, numMonths)
    const last = months[months.length - 1]
    const targetPrincipal = (targetDailyInterest * 365) / annualRate
    const hitMonth = months.findIndex((m) => m.dailyInterest >= targetDailyInterest)

    return {
      label,
      deposit: firstDeposit + recurring * (numMonths - 1),
      finalPrincipal: last.principal + last.monthlyInterest,
      finalDailyInterest: dailyInterest(last.principal + last.monthlyInterest, annualRate),
      totalInterestEarned: last.cumulativeInterest,
      monthsToTarget: hitMonth >= 0 ? hitMonth + 1 : null,
      months,
    }
  })
}

// Solve: how many months to reach target daily interest with given monthly deposit
export function monthsToTarget(
  startPrincipal: number,
  annualRate: number,
  monthlyDeposit: number,
  targetDailyInterest: number,
  maxMonths = 600
): number | null {
  let principal = startPrincipal
  for (let i = 0; i < maxMonths; i++) {
    const daily = dailyInterest(principal, annualRate)
    if (daily >= targetDailyInterest) return i
    const interest = monthlyInterest(principal, annualRate)
    principal += interest + monthlyDeposit
  }
  return null
}

// Required monthly deposit to reach target in N months
export function requiredMonthlyDeposit(
  startPrincipal: number,
  annualRate: number,
  targetDailyInterest: number,
  targetMonths: number
): number {
  const targetPrincipal = (targetDailyInterest * 365) / annualRate
  if (targetPrincipal <= startPrincipal) return 0
  // Annuity: FV = P*(1+r)^n + PMT*((1+r)^n - 1)/r
  const r = annualRate / 12
  const n = targetMonths
  const fvPrincipal = startPrincipal * Math.pow(1 + r, n)
  if (fvPrincipal >= targetPrincipal) return 0
  const annuityFactor = (Math.pow(1 + r, n) - 1) / r
  return (targetPrincipal - fvPrincipal) / annuityFactor
}

// Build deposit map from schedule entries
export function buildDepositMap(
  entries: DepositEntry[],
  startDate: Date,
  numMonths: number
): { month: number; amount: number }[] {
  const result: { month: number; amount: number }[] = []
  for (const entry of entries) {
    const entryDate = new Date(entry.date)
    const monthOffset =
      (entryDate.getFullYear() - startDate.getFullYear()) * 12 +
      (entryDate.getMonth() - startDate.getMonth())
    if (monthOffset >= 0 && monthOffset < numMonths) {
      const existing = result.find((r) => r.month === monthOffset)
      if (existing) existing.amount += entry.amount
      else result.push({ month: monthOffset, amount: entry.amount })
    }
  }
  return result
}

// Infer annual rate from daily interest and principal
export function inferAnnualRate(principal: number, dailyInterest: number): number {
  return (dailyInterest * 365) / principal
}

// e.g. infer from your data: 1032 daily on 2,402,418 → ~15.68%
export const DEFAULT_ANNUAL_RATE = inferAnnualRate(2_402_418, 1032)
