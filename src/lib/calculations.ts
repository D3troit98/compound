export type DepositEntry = {
  date: string // ISO date (YYYY-MM-DD)
  amount: number
}

export type ProjectionRow = {
  month: string // YYYY-MM
  label: string // localized month label
  principal: number
  monthlyInterest: number
  dailyInterest: number
  deposit: number
  cumulativeInterest: number
}

export type ScenarioResult = {
  label: string
  deposit: number
  finalPrincipal: number
  finalDailyInterest: number
  totalInterestEarned: number
  monthsToTarget: number | null
  months: ProjectionRow[]
}

const NGN = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
})

const NGN_2DP = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 2,
})

export function fmtCurrency(value: number, maximumFractionDigits = 0): string {
  const nf = maximumFractionDigits === 2 ? NGN_2DP : NGN
  const out = nf.format(Number.isFinite(value) ? value : 0)
  return out.replace(/^NGN/, "₦")
}

export function fmtShort(value: number): string {
  const v = Number.isFinite(value) ? value : 0
  const abs = Math.abs(v)
  const sign = v < 0 ? "-" : ""
  if (abs >= 1_000_000_000) return `${sign}₦${(abs / 1_000_000_000).toFixed(2)}B`
  if (abs >= 1_000_000) return `${sign}₦${(abs / 1_000_000).toFixed(2)}M`
  if (abs >= 1_000) return `${sign}₦${(abs / 1_000).toFixed(2)}K`
  return `${sign}${fmtCurrency(abs, 0)}`
}

export function dailyInterest(principal: number, annualRate: number): number {
  if (!Number.isFinite(principal) || !Number.isFinite(annualRate) || annualRate <= 0) return 0
  return (principal * annualRate) / 365
}

export function monthlyInterest(principal: number, annualRate: number): number {
  if (!Number.isFinite(principal) || !Number.isFinite(annualRate) || annualRate <= 0) return 0
  return (principal * annualRate) / 12
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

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
      month: `${year}-${String(month).padStart(2, "0")}`,
      label: date.toLocaleDateString("en-NG", { month: "long", year: "numeric" }),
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

export function generateScenarios(
  startPrincipal: number,
  annualRate: number,
  firstMonthDeposit: number,
  recurringDeposit: number,
  numMonths: number,
  targetDailyInterest: number
): ScenarioResult[] {
  const scenarios = [
    { label: "No deposits", firstDeposit: 0, recurring: 0 },
    {
      label: `+${fmtCurrency(firstMonthDeposit, 0)} then nothing`,
      firstDeposit: firstMonthDeposit,
      recurring: 0,
    },
    {
      label: `+${fmtCurrency(firstMonthDeposit, 0)} then +${fmtCurrency(recurringDeposit, 0)}/mo`,
      firstDeposit: firstMonthDeposit,
      recurring: recurringDeposit,
    },
  ]

  return scenarios.map(({ label, firstDeposit, recurring }) => {
    const deposits = Array.from({ length: numMonths }, (_, i) => ({
      month: i,
      amount: i === 0 ? firstDeposit : recurring,
    }))
    const months = generateProjection(startPrincipal, annualRate, deposits, numMonths)
    const last = months[months.length - 1]
    const hitMonth = months.findIndex((m) => m.dailyInterest >= targetDailyInterest)

    const lastPrincipal = last ? last.principal + last.monthlyInterest : startPrincipal
    return {
      label,
      deposit: firstDeposit + recurring * (numMonths - 1),
      finalPrincipal: lastPrincipal,
      finalDailyInterest: dailyInterest(lastPrincipal, annualRate),
      totalInterestEarned: last?.cumulativeInterest ?? 0,
      monthsToTarget: hitMonth >= 0 ? hitMonth + 1 : null,
      months,
    }
  })
}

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

export function requiredMonthlyDeposit(
  startPrincipal: number,
  annualRate: number,
  targetDailyInterest: number,
  targetMonths: number
): number {
  const targetPrincipal = (targetDailyInterest * 365) / annualRate
  if (targetPrincipal <= startPrincipal) return 0
  const r = annualRate / 12
  const n = targetMonths
  const fvPrincipal = startPrincipal * Math.pow(1 + r, n)
  if (fvPrincipal >= targetPrincipal) return 0
  const annuityFactor = (Math.pow(1 + r, n) - 1) / r
  return (targetPrincipal - fvPrincipal) / annuityFactor
}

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

export function inferAnnualRate(principal: number, daily: number): number {
  if (!Number.isFinite(principal) || principal <= 0) return 0
  return (daily * 365) / principal
}

// Example: infer from "1032 daily on 2,402,418" -> ~15.68%
export const DEFAULT_ANNUAL_RATE = inferAnnualRate(2_402_418, 1032)

