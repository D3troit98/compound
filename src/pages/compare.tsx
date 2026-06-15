import * as React from "react"
import { CartesianGrid, Line, LineChart, Tooltip as RechartsTooltip, XAxis, YAxis } from "recharts"
import { useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import {
  DEFAULT_ANNUAL_RATE,
  fmtCurrency,
  generateScenarios,
} from "@/lib/calculations"
import { getScenario } from "@/lib/scenarios"
import { SaveScenarioDialog } from "@/components/app/save-scenario-dialog"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { ChartContainer } from "@/components/ui/chart"

function parseMoney(raw: string): number {
  const n = Number.parseFloat(raw.replace(/,/g, ""))
  return Number.isFinite(n) ? n : 0
}

export default function ComparePage() {
  const [params, setParams] = useSearchParams()
  const [principal, setPrincipal] = React.useState("2402417.87")
  const [annualRatePct, setAnnualRatePct] = React.useState((DEFAULT_ANNUAL_RATE * 100).toFixed(2))
  const [months, setMonths] = React.useState(24)
  const [targetDaily, setTargetDaily] = React.useState(2500)
  const [firstDeposit, setFirstDeposit] = React.useState(700000)
  const [recurringDeposit, setRecurringDeposit] = React.useState(100000)

  React.useEffect(() => {
    const id = params.get("load")
    if (!id) return
    const s = getScenario(id)
    if (!s || s.type !== "compare") return
    const st = s.state as any
    if (typeof st?.principal === "string") setPrincipal(st.principal)
    if (typeof st?.annualRatePct === "string") setAnnualRatePct(st.annualRatePct)
    if (typeof st?.months === "number") setMonths(st.months)
    if (typeof st?.targetDaily === "number") setTargetDaily(st.targetDaily)
    if (typeof st?.firstDeposit === "number") setFirstDeposit(st.firstDeposit)
    if (typeof st?.recurringDeposit === "number") setRecurringDeposit(st.recurringDeposit)
    params.delete("load")
    setParams(params, { replace: true })
    toast.message("Scenario loaded", { description: s.name })
  }, [params, setParams])

  const p = parseMoney(principal)
  const r = (Number.parseFloat(annualRatePct) || DEFAULT_ANNUAL_RATE * 100) / 100

  const scenarios = React.useMemo(
    () => generateScenarios(p, r, firstDeposit, recurringDeposit, months, targetDaily),
    [p, r, firstDeposit, recurringDeposit, months, targetDaily]
  )

  const chart = React.useMemo(() => {
    const maxLen = Math.max(...scenarios.map((s) => s.months.length))
    return Array.from({ length: maxLen }, (_, i) => {
      const label = scenarios[0]?.months[i]?.label ?? `Month ${i + 1}`
      const row: Record<string, any> = { label: label.split(" ")[0].slice(0, 3) + " " + label.split(" ")[1].slice(2) }
      scenarios.forEach((s, idx) => {
        const m = s.months[i]
        row[`s${idx}`] = m ? Math.round(m.dailyInterest) : null
      })
      return row
    })
  }, [scenarios])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Compare Scenarios</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Compare deposit strategies and see how quickly you reach a daily target.
          </p>
        </div>
        <SaveScenarioDialog
          type="compare"
          defaultName="Comparison scenario"
          getState={() => ({
            principal,
            annualRatePct,
            months,
            targetDaily,
            firstDeposit,
            recurringDeposit,
          })}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[380px_1fr] lg:items-start">
        <Card className="p-5">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label>Starting principal</Label>
              <Input value={principal} onChange={(e) => setPrincipal(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Annual interest rate (%)</Label>
              <Input value={annualRatePct} onChange={(e) => setAnnualRatePct(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-3">
                <Label>Daily target</Label>
                <div className="text-sm font-medium">{fmtCurrency(targetDaily, 0)}</div>
              </div>
              <Slider value={[targetDaily]} min={500} max={20000} step={500} onValueChange={(v) => setTargetDaily(v[0] ?? 0)} />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-3">
                <Label>Months</Label>
                <div className="text-sm font-medium">{months}</div>
              </div>
              <Slider value={[months]} min={6} max={60} step={6} onValueChange={(v) => setMonths(v[0] ?? 24)} />
            </div>
            <div className="grid gap-2">
              <Label>First month deposit</Label>
              <Input inputMode="numeric" value={String(firstDeposit)} onChange={(e) => setFirstDeposit(Number(e.target.value))} />
            </div>
            <div className="grid gap-2">
              <Label>Recurring monthly deposit</Label>
              <Input inputMode="numeric" value={String(recurringDeposit)} onChange={(e) => setRecurringDeposit(Number(e.target.value))} />
            </div>
          </div>
        </Card>

        <div className="grid gap-4">
          <div className="grid gap-4 md:grid-cols-3">
            {scenarios.map((s) => (
              <Card key={s.label} className="p-4">
                <div className="text-xs text-muted-foreground">{s.label}</div>
                <div className="mt-1 text-lg font-semibold">{fmtCurrency(s.finalDailyInterest, 0)} / day</div>
                <div className="mt-2 grid gap-1 text-xs text-muted-foreground">
                  <div>Deposits: <span className="font-medium text-foreground">{fmtCurrency(s.deposit, 0)}</span></div>
                  <div>Final principal: <span className="font-medium text-foreground">{fmtCurrency(s.finalPrincipal, 0)}</span></div>
                  <div>Interest earned: <span className="font-medium text-foreground">{fmtCurrency(s.totalInterestEarned, 0)}</span></div>
                  <div>
                    Target hit:{" "}
                    <span className="font-medium text-foreground">
                      {s.monthsToTarget ? `${s.monthsToTarget} mo` : "Not in window"}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Card className="p-4">
            <div className="mb-3">
              <div className="text-sm font-medium">Daily earnings over time</div>
              <div className="text-xs text-muted-foreground">
                Lines show daily interest for each scenario.
              </div>
            </div>
            <ChartContainer
              className="h-[320px] w-full"
              config={{
                s0: { label: "No deposits", color: "var(--chart-3)" },
                s1: { label: "First month only", color: "var(--chart-2)" },
                s2: { label: "Recurring", color: "var(--primary)" },
              }}
            >
              <LineChart data={chart} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" tickMargin={8} minTickGap={16} />
                <YAxis tickFormatter={(v) => String(v)} width={44} />
                <RechartsTooltip formatter={(value: any) => fmtCurrency(Number(value), 0)} />
                <Line type="monotone" dataKey="s0" stroke="var(--chart-3)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="s1" stroke="var(--chart-2)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="s2" stroke="var(--primary)" strokeWidth={2} dot={false} />
              </LineChart>
            </ChartContainer>
          </Card>
        </div>
      </div>
    </div>
  )
}
