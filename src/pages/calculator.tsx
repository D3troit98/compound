import * as React from "react"
import { Download, Plus, Trash2 } from "lucide-react"
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts"
import { useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import {
  DEFAULT_ANNUAL_RATE,
  dailyInterest,
  fmtCurrency,
  generateProjection,
  monthsToTarget,
  requiredMonthlyDeposit,
} from "@/lib/calculations"
import { getScenario } from "@/lib/scenarios"
import { SaveScenarioDialog } from "@/components/app/save-scenario-dialog"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ChartContainer } from "@/components/ui/chart"
import { NativeSelect } from "@/components/ui/native-select"

type DepositRow = {
  id: number
  month: number // 0-indexed offset from now
  amount: number
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const now = new Date()

function monthLabel(offset: number) {
  const d = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

function parseMoney(raw: string): number {
  const n = Number.parseFloat(raw.replace(/,/g, ""))
  return Number.isFinite(n) ? n : 0
}

export default function CalculatorPage() {
  const [params, setParams] = useSearchParams()
  const [principal, setPrincipal] = React.useState("2402417.87")
  const [annualRatePct, setAnnualRatePct] = React.useState((DEFAULT_ANNUAL_RATE * 100).toFixed(2))
  const [targetDaily, setTargetDaily] = React.useState(2500)
  const [projMonths, setProjMonths] = React.useState(12)
  const [bulkDepositAmount, setBulkDepositAmount] = React.useState("50000")
  const [bulkDepositMonths, setBulkDepositMonths] = React.useState("8")
  const [deposits, setDeposits] = React.useState<DepositRow[]>([
    { id: 1, month: 1, amount: 700000 },
    { id: 2, month: 2, amount: 100000 },
    { id: 3, month: 3, amount: 100000 },
  ])

  // Load scenario once via ?load=...
  React.useEffect(() => {
    const id = params.get("load")
    if (!id) return
    const s = getScenario(id)
    if (!s || s.type !== "calculator") return
    const st = s.state as any
    if (typeof st?.principal === "string") setPrincipal(st.principal)
    if (typeof st?.annualRatePct === "string") setAnnualRatePct(st.annualRatePct)
    if (typeof st?.targetDaily === "number") setTargetDaily(st.targetDaily)
    if (typeof st?.projMonths === "number") setProjMonths(st.projMonths)
    if (Array.isArray(st?.deposits)) {
      const next = st.deposits
        .map((d: any) => ({
          id: typeof d.id === "number" ? d.id : Date.now(),
          month: typeof d.month === "number" ? d.month : 0,
          amount: typeof d.amount === "number" ? d.amount : 0,
        }))
        .filter((d: DepositRow) => Number.isFinite(d.month) && Number.isFinite(d.amount))
      setDeposits(next)
    }
    params.delete("load")
    setParams(params, { replace: true })
    toast.message("Scenario loaded", { description: s.name })
  }, [params, setParams])

  const p = parseMoney(principal)
  const r = (Number.parseFloat(annualRatePct) || DEFAULT_ANNUAL_RATE * 100) / 100

  const depositMap = React.useMemo(() => {
    const map: { month: number; amount: number }[] = []
    for (const d of deposits) {
      const existing = map.find((x) => x.month === d.month)
      if (existing) existing.amount += d.amount
      else map.push({ month: d.month, amount: d.amount })
    }
    return map
  }, [deposits])

  const furthestDepositMonth = React.useMemo(
    () => deposits.reduce((max, deposit) => Math.max(max, deposit.month + 1), 0),
    [deposits]
  )
  const effectiveProjMonths = Math.max(projMonths, furthestDepositMonth)

  const projection = React.useMemo(
    () => generateProjection(p, r, depositMap, effectiveProjMonths),
    [p, r, depositMap, effectiveProjMonths]
  )

  const reqDeposit = requiredMonthlyDeposit(p, r, targetDaily, projMonths)
  const mthsToHit = monthsToTarget(p, r, reqDeposit, targetDaily)

  const totalDeposits = deposits.reduce((s, d) => s + d.amount, 0)
  const last = projection[projection.length - 1]
  const finalPrincipal = last ? last.principal + last.monthlyInterest : p
  const finalDaily = dailyInterest(finalPrincipal, r)

  const chartData = projection.map((row) => ({
    label: row.label.split(" ")[0].slice(0, 3) + " " + row.label.split(" ")[1].slice(2),
    principal: Math.round(row.principal),
    daily: Math.round(row.dailyInterest),
    interest: Math.round(row.monthlyInterest),
  }))

  const addDeposit = () => {
    const nextMonth = deposits.length ? Math.max(...deposits.map((d) => d.month)) + 1 : 1
    setDeposits((prev) => [...prev, { id: Date.now(), month: nextMonth, amount: 100000 }])
  }

  const applyBulkDeposits = () => {
    const amount = Math.max(0, Math.round(parseMoney(bulkDepositAmount)))
    const months = Math.max(0, Math.min(60, Number.parseInt(bulkDepositMonths, 10) || 0))

    if (amount <= 0 || months <= 0) {
      toast.error("Enter a valid amount and number of months")
      return
    }

    setDeposits((prev) => {
      const filtered = prev.filter((d) => d.month < 1 || d.month > months)
      const repeated = Array.from({ length: months }, (_, index) => ({
        id: Date.now() + index,
        month: index + 1,
        amount,
      }))
      return [...filtered, ...repeated].sort((a, b) => a.month - b.month || a.id - b.id)
    })

    toast.success(`Applied ${fmtCurrency(amount, 0)} to the next ${months} months`)
  }

  const removeDeposit = (id: number) => setDeposits((prev) => prev.filter((d) => d.id !== id))

  const updateDeposit = (id: number, patch: Partial<DepositRow>) =>
    setDeposits((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)))

  const exportCsv = () => {
    const header = ["Month", "Principal", "Deposit", "Interest", "Daily", "CumulativeInterest"]
    const rows = projection.map((row) => [
      row.label,
      Math.round(row.principal),
      Math.round(row.deposit),
      Math.round(row.monthlyInterest),
      Math.round(row.dailyInterest),
      Math.round(row.cumulativeInterest),
    ])
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
      .join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "compound-projection.csv"
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Exported CSV")
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Calculator</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Set principal and interest rate, schedule deposits, and preview growth over time.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportCsv}>
            <Download className="mr-2 h-4 w-4" /> Export CSV
          </Button>
          <SaveScenarioDialog
            type="calculator"
            defaultName="Calculator scenario"
            getState={() => ({
              principal,
              annualRatePct,
              targetDaily,
              projMonths,
              deposits,
            })}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[380px_1fr] lg:items-start">
        <Card className="p-5">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="principal">Starting principal</Label>
              <Input
                id="principal"
                inputMode="decimal"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
                placeholder="2402417.87"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="rate">Annual interest rate (%)</Label>
              <Input
                id="rate"
                inputMode="decimal"
                value={annualRatePct}
                onChange={(e) => setAnnualRatePct(e.target.value)}
                placeholder={(DEFAULT_ANNUAL_RATE * 100).toFixed(2)}
              />
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-3">
                <Label>Daily target</Label>
                <div className="text-sm font-medium">{fmtCurrency(targetDaily, 0)}</div>
              </div>
              <Slider
                value={[targetDaily]}
                min={500}
                max={20000}
                step={500}
                onValueChange={(v) => setTargetDaily(v[0] ?? 0)}
              />
              <div className="text-xs text-muted-foreground">
                Required principal:{" "}
                <span className="font-medium text-foreground">
                  {fmtCurrency((targetDaily * 365) / Math.max(r, 0.000001), 0)}
                </span>
              </div>
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-3">
                <Label>Projection length</Label>
                <div className="text-sm font-medium">{projMonths} months</div>
              </div>
              <Slider
                value={[projMonths]}
                min={3}
                max={60}
                step={3}
                onValueChange={(v) => setProjMonths(v[0] ?? 12)}
              />
              <div className="text-xs text-muted-foreground">
                Monthly deposit to hit target in {projMonths} months:{" "}
                <span className="font-medium text-foreground">
                  {reqDeposit > 0 ? fmtCurrency(reqDeposit, 0) : "—"}
                </span>
                {mthsToHit !== null && reqDeposit > 0 ? ` (hits in ~${mthsToHit} mo)` : ""}
              </div>
              {effectiveProjMonths > projMonths ? (
                <div className="text-xs text-muted-foreground">
                  Projection extended to {effectiveProjMonths} months so all scheduled deposits are included.
                </div>
              ) : null}
            </div>
          </div>
        </Card>

        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="p-4">
              <div className="text-xs text-muted-foreground">Total deposits</div>
              <div className="mt-1 text-lg font-semibold">{fmtCurrency(totalDeposits, 0)}</div>
            </Card>
            <Card className="p-4">
              <div className="text-xs text-muted-foreground">Final principal</div>
              <div className="mt-1 text-lg font-semibold">{fmtCurrency(finalPrincipal, 0)}</div>
            </Card>
            <Card className="p-4">
              <div className="text-xs text-muted-foreground">Final daily</div>
              <div className="mt-1 text-lg font-semibold">{fmtCurrency(finalDaily, 0)}</div>
            </Card>
          </div>

          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium">Deposits</div>
                <div className="text-xs text-muted-foreground">
                  Add month offsets from today. Deposit is applied at the start of the month in the projection.
                </div>
              </div>
              <Button onClick={addDeposit} size="sm" variant="outline">
                <Plus className="mr-2 h-4 w-4" /> Add
              </Button>
            </div>
            <div className="mb-4 grid gap-2 rounded-md border p-3 md:grid-cols-[1.2fr_0.8fr_auto] md:items-end">
              <div className="grid gap-1">
                <Label htmlFor="bulk-deposit-amount" className="text-xs">
                  Apply amount to each month
                </Label>
                <Input
                  id="bulk-deposit-amount"
                  inputMode="numeric"
                  value={bulkDepositAmount}
                  onChange={(e) => setBulkDepositAmount(e.target.value)}
                  placeholder="50000"
                />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="bulk-deposit-months" className="text-xs">
                  Number of months
                </Label>
                <Input
                  id="bulk-deposit-months"
                  inputMode="numeric"
                  value={bulkDepositMonths}
                  onChange={(e) => setBulkDepositMonths(e.target.value)}
                  placeholder="8"
                />
              </div>
              <Button onClick={applyBulkDeposits} size="sm">
                Apply to next months
              </Button>
              <div className="text-xs text-muted-foreground md:col-span-3">
                Example: enter `50000` and `8` to fill months 1 to 8, then adjust any month manually below.
              </div>
            </div>
            <div className="grid gap-2">
              {deposits.length === 0 ? (
                <div className="rounded-md border p-4 text-sm text-muted-foreground">
                  No deposits scheduled.
                </div>
              ) : (
                deposits.map((dep) => (
                  <div key={dep.id} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                    <div className="grid gap-1">
                      <Label className="text-xs">Month</Label>
                      <NativeSelect
                        value={String(dep.month)}
                        onChange={(e) => updateDeposit(dep.id, { month: Number(e.target.value) })}
                      >
                        {Array.from({ length: 60 }, (_, i) => i).map((m) => (
                          <option key={m} value={m}>
                            {m === 0 ? "This month" : `${monthLabel(m)} (+${m})`}
                          </option>
                        ))}
                      </NativeSelect>
                    </div>
                    <div className="grid gap-1">
                      <Label className="text-xs">Amount</Label>
                      <Input
                        inputMode="numeric"
                        value={String(dep.amount)}
                        onChange={(e) => updateDeposit(dep.id, { amount: Number(e.target.value) })}
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeDeposit(dep.id)}
                      aria-label="Remove deposit"
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-4">
            <div className="mb-3">
              <div className="text-sm font-medium">Growth chart</div>
              <div className="text-xs text-muted-foreground">
                Principal and daily earnings across the projection window.
              </div>
            </div>
            <ChartContainer
              className="h-[280px] w-full"
              config={{
                principal: { label: "Principal", color: "var(--primary)" },
                daily: { label: "Daily", color: "var(--chart-2)" },
              }}
            >
              <ComposedChart data={chartData} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" tickMargin={8} minTickGap={16} />
                <YAxis
                  yAxisId="left"
                  tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
                  width={44}
                />
                <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `${v}`} width={36} />
                <RechartsTooltip
                  contentStyle={{ borderRadius: 8 }}
                  formatter={(value: any, name: any) => [fmtCurrency(Number(value), 0), name]}
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="principal"
                  fill="color-mix(in oklab, var(--primary) 18%, transparent)"
                  stroke="var(--primary)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="daily"
                  stroke="var(--chart-2)"
                  strokeWidth={2}
                  dot={false}
                />
              </ComposedChart>
            </ChartContainer>
          </Card>

          <Card className="p-4">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <div className="text-sm font-medium">Projection table</div>
                <div className="text-xs text-muted-foreground">Monthly rows (interest is day-count adjusted).</div>
              </div>
            </div>
            <div className="overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead className="text-right">Principal</TableHead>
                    <TableHead className="text-right">Deposit</TableHead>
                    <TableHead className="text-right">Interest</TableHead>
                    <TableHead className="text-right">Daily</TableHead>
                    <TableHead className="text-right">Cum. Interest</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {projection.map((row) => (
                    <TableRow key={row.month}>
                      <TableCell className="whitespace-nowrap font-medium">{row.label}</TableCell>
                      <TableCell className="text-right tabular-nums">{fmtCurrency(row.principal, 0)}</TableCell>
                      <TableCell className="text-right tabular-nums">{fmtCurrency(row.deposit, 0)}</TableCell>
                      <TableCell className="text-right tabular-nums">{fmtCurrency(row.monthlyInterest, 0)}</TableCell>
                      <TableCell className="text-right tabular-nums">{fmtCurrency(row.dailyInterest, 0)}</TableCell>
                      <TableCell className="text-right tabular-nums">{fmtCurrency(row.cumulativeInterest, 0)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
