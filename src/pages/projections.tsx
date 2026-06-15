import * as React from "react"
import { CartesianGrid, Line, LineChart, Tooltip as RechartsTooltip, XAxis, YAxis } from "recharts"
import { Download } from "lucide-react"
import { useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import {
  DEFAULT_ANNUAL_RATE,
  dailyInterest,
  fmtCurrency,
  generateProjection,
} from "@/lib/calculations"
import { getScenario } from "@/lib/scenarios"
import { SaveScenarioDialog } from "@/components/app/save-scenario-dialog"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ChartContainer } from "@/components/ui/chart"

function parseMoney(raw: string): number {
  const n = Number.parseFloat(raw.replace(/,/g, ""))
  return Number.isFinite(n) ? n : 0
}

export default function ProjectionsPage() {
  const [params, setParams] = useSearchParams()
  const [principal, setPrincipal] = React.useState("2402417.87")
  const [annualRatePct, setAnnualRatePct] = React.useState((DEFAULT_ANNUAL_RATE * 100).toFixed(2))
  const [years, setYears] = React.useState(5)
  const [firstMonth, setFirstMonth] = React.useState(700000)
  const [monthly, setMonthly] = React.useState(100000)
  const [targetDaily, setTargetDaily] = React.useState(2500)

  React.useEffect(() => {
    const id = params.get("load")
    if (!id) return
    const s = getScenario(id)
    if (!s || s.type !== "projections") return
    const st = s.state as any
    if (typeof st?.principal === "string") setPrincipal(st.principal)
    if (typeof st?.annualRatePct === "string") setAnnualRatePct(st.annualRatePct)
    if (typeof st?.years === "number") setYears(st.years)
    if (typeof st?.firstMonth === "number") setFirstMonth(st.firstMonth)
    if (typeof st?.monthly === "number") setMonthly(st.monthly)
    if (typeof st?.targetDaily === "number") setTargetDaily(st.targetDaily)
    params.delete("load")
    setParams(params, { replace: true })
    toast.message("Scenario loaded", { description: s.name })
  }, [params, setParams])

  const p = parseMoney(principal)
  const r = (Number.parseFloat(annualRatePct) || DEFAULT_ANNUAL_RATE * 100) / 100
  const months = years * 12

  const deposits = React.useMemo(
    () =>
      Array.from({ length: months }, (_, i) => ({
        month: i,
        amount: i === 0 ? firstMonth : monthly,
      })),
    [months, firstMonth, monthly]
  )

  const projection = React.useMemo(
    () => generateProjection(p, r, deposits, months),
    [p, r, deposits, months]
  )

  const last = projection[projection.length - 1]
  const finalPrincipal = last ? last.principal + last.monthlyInterest : p
  const finalDaily = dailyInterest(finalPrincipal, r)

  const chart = projection.map((row) => ({
    label: row.label.split(" ")[0].slice(0, 3) + " " + row.label.split(" ")[1].slice(2),
    principal: Math.round(row.principal),
    daily: Math.round(row.dailyInterest),
  }))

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
    a.download = "compound-projections.csv"
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Exported CSV")
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Projections</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Longer-range projection with a simple deposit plan and a yearly summary.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportCsv}>
            <Download className="mr-2 h-4 w-4" /> Export CSV
          </Button>
          <SaveScenarioDialog
            type="projections"
            defaultName="Projections scenario"
            getState={() => ({
              principal,
              annualRatePct,
              years,
              firstMonth,
              monthly,
              targetDaily,
            })}
          />
        </div>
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
                <Label>Years</Label>
                <div className="text-sm font-medium">{years}y</div>
              </div>
              <Slider value={[years]} min={1} max={20} step={1} onValueChange={(v) => setYears(v[0] ?? 5)} />
            </div>
            <div className="grid gap-2">
              <Label>First month deposit</Label>
              <Input inputMode="numeric" value={String(firstMonth)} onChange={(e) => setFirstMonth(Number(e.target.value))} />
            </div>
            <div className="grid gap-2">
              <Label>Monthly deposit</Label>
              <Input inputMode="numeric" value={String(monthly)} onChange={(e) => setMonthly(Number(e.target.value))} />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-3">
                <Label>Daily target</Label>
                <div className="text-sm font-medium">{fmtCurrency(targetDaily, 0)}</div>
              </div>
              <Slider value={[targetDaily]} min={500} max={20000} step={500} onValueChange={(v) => setTargetDaily(v[0] ?? 2500)} />
            </div>
          </div>
        </Card>

        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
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
            <div className="mb-3">
              <div className="text-sm font-medium">Principal & daily earnings</div>
              <div className="text-xs text-muted-foreground">
                Preview the next {years} years ({months} months).
              </div>
            </div>
            <ChartContainer
              className="h-[320px] w-full"
              config={{
                principal: { label: "Principal", color: "var(--primary)" },
                daily: { label: "Daily", color: "var(--chart-2)" },
              }}
            >
              <LineChart data={chart} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" tickMargin={8} minTickGap={18} />
                <YAxis yAxisId="left" tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} width={44} />
                <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => String(v)} width={36} />
                <RechartsTooltip formatter={(value: any, name: any) => [fmtCurrency(Number(value), 0), name]} />
                <Line yAxisId="left" type="monotone" dataKey="principal" stroke="var(--primary)" strokeWidth={2} dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="daily" stroke="var(--chart-2)" strokeWidth={2} dot={false} />
              </LineChart>
            </ChartContainer>
          </Card>

          <Card className="p-4">
            <div className="mb-3">
              <div className="text-sm font-medium">Yearly summary</div>
              <div className="text-xs text-muted-foreground">
                Snapshot at the end of each year (highlights the first year that meets the target).
              </div>
            </div>
            <div className="overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Year</TableHead>
                    <TableHead className="text-right">Principal</TableHead>
                    <TableHead className="text-right">Daily</TableHead>
                    <TableHead className="text-right">Cum. Interest</TableHead>
                    <TableHead className="text-right">Deposits</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.from({ length: years }, (_, yi) => {
                    const row = projection[(yi + 1) * 12 - 1] ?? projection[projection.length - 1]
                    const depThisYear = deposits
                      .slice(yi * 12, (yi + 1) * 12)
                      .reduce((s, d) => s + d.amount, 0)
                    const hit = row && row.dailyInterest >= targetDaily
                    return (
                      <TableRow key={yi} className={hit ? "bg-muted/40" : ""}>
                        <TableCell className="font-medium">Year {yi + 1}{hit ? " (target)" : ""}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtCurrency(row?.principal ?? 0, 0)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtCurrency(row?.dailyInterest ?? 0, 0)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtCurrency(row?.cumulativeInterest ?? 0, 0)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtCurrency(depThisYear, 0)}</TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
