import * as React from "react"
import { useSearchParams } from "react-router-dom"
import { CalendarClock, Save } from "lucide-react"
import { toast } from "sonner"

import { DEFAULT_ANNUAL_RATE, fmtCurrency, monthsToTarget, requiredMonthlyDeposit } from "@/lib/calculations"
import { getScenario } from "@/lib/scenarios"
import { useScenarios } from "@/hooks/use-scenarios"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

function parseMoney(raw: string): number {
  const n = Number.parseFloat(raw.replace(/,/g, ""))
  return Number.isFinite(n) ? n : 0
}

function addMonths(date: Date, months: number) {
  const d = new Date(date)
  d.setMonth(d.getMonth() + months)
  return d
}

export default function GoalsPage() {
  const [params, setParams] = useSearchParams()
  const { create } = useScenarios()

  const [principal, setPrincipal] = React.useState("2402417.87")
  const [annualRatePct, setAnnualRatePct] = React.useState((DEFAULT_ANNUAL_RATE * 100).toFixed(2))
  const [targetDaily, setTargetDaily] = React.useState(2500)

  // Mode A: user can deposit X/mo
  const [monthlyDeposit, setMonthlyDeposit] = React.useState(100000)
  const [maxMonths, setMaxMonths] = React.useState(240)

  // Mode B: user wants to hit in N months
  const [targetMonths, setTargetMonths] = React.useState(24)

  const p = parseMoney(principal)
  const r = (Number.parseFloat(annualRatePct) || DEFAULT_ANNUAL_RATE * 100) / 100

  const monthsHit = React.useMemo(
    () => monthsToTarget(p, r, monthlyDeposit, targetDaily, maxMonths),
    [p, r, monthlyDeposit, targetDaily, maxMonths]
  )

  const hitDate = React.useMemo(() => {
    if (monthsHit === null) return null
    return addMonths(new Date(), monthsHit)
  }, [monthsHit])

  const required = React.useMemo(
    () => requiredMonthlyDeposit(p, r, targetDaily, targetMonths),
    [p, r, targetDaily, targetMonths]
  )

  // Load scenario once via ?load=...
  React.useEffect(() => {
    const id = params.get("load")
    if (!id) return
    const s = getScenario(id)
    if (!s || s.type !== "goals") return
    const st = s.state as any
    if (typeof st?.principal === "string") setPrincipal(st.principal)
    if (typeof st?.annualRatePct === "string") setAnnualRatePct(st.annualRatePct)
    if (typeof st?.targetDaily === "number") setTargetDaily(st.targetDaily)
    if (typeof st?.monthlyDeposit === "number") setMonthlyDeposit(st.monthlyDeposit)
    if (typeof st?.maxMonths === "number") setMaxMonths(st.maxMonths)
    if (typeof st?.targetMonths === "number") setTargetMonths(st.targetMonths)

    // remove param to avoid re-applying
    params.delete("load")
    setParams(params, { replace: true })
  }, [params, setParams])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Goal Planner</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Answer the question users care about most: “When do I reach my target?”
          </p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">
              <Save className="mr-2 h-4 w-4" /> Save
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save goal scenario</DialogTitle>
            </DialogHeader>
            <SaveScenarioForm
              defaultName="Goal plan"
              onSave={(name) => {
                const created = create({
                  type: "goals",
                  name,
                  state: {
                    principal,
                    annualRatePct,
                    targetDaily,
                    monthlyDeposit,
                    maxMonths,
                    targetMonths,
                  },
                })
                toast.success("Saved")
                toast.message(created.name, { description: "Added to your library." })
              }}
            />
          </DialogContent>
        </Dialog>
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
              <Label>Daily target</Label>
              <Input
                inputMode="numeric"
                value={String(targetDaily)}
                onChange={(e) => setTargetDaily(Number(e.target.value))}
              />
            </div>
          </div>
        </Card>

        <div className="grid gap-4">
          <Tabs defaultValue="deposit">
            <TabsList>
              <TabsTrigger value="deposit">I can deposit monthly</TabsTrigger>
              <TabsTrigger value="timeline">I want to hit by a date</TabsTrigger>
            </TabsList>

            <TabsContent value="deposit" className="mt-4">
              <Card className="p-5">
                <div className="grid gap-4 md:grid-cols-2 md:items-end">
                  <div className="grid gap-2">
                    <Label>Monthly deposit</Label>
                    <Input
                      inputMode="numeric"
                      value={String(monthlyDeposit)}
                      onChange={(e) => setMonthlyDeposit(Number(e.target.value))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Max months to search</Label>
                    <Input
                      inputMode="numeric"
                      value={String(maxMonths)}
                      onChange={(e) => setMaxMonths(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="mt-5 grid gap-3 rounded-lg border bg-muted/20 p-4">
                  <div className="text-sm font-medium">Result</div>
                  {monthsHit === null ? (
                    <div className="text-sm text-muted-foreground">
                      Target not reached within {maxMonths} months at {fmtCurrency(monthlyDeposit, 0)}/mo.
                    </div>
                  ) : (
                    <div className="grid gap-2 text-sm">
                      <div>
                        You reach <span className="font-medium">{fmtCurrency(targetDaily, 0)}</span>/day in{" "}
                        <span className="font-medium">{monthsHit}</span> months.
                      </div>
                      {hitDate ? (
                        <div className="inline-flex items-center gap-2 text-muted-foreground">
                          <CalendarClock className="h-4 w-4" />
                          Around {hitDate.toLocaleDateString(undefined, { year: "numeric", month: "long" })}
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="timeline" className="mt-4">
              <Card className="p-5">
                <div className="grid gap-4 md:grid-cols-2 md:items-end">
                  <div className="grid gap-2">
                    <Label>Target months</Label>
                    <Input
                      inputMode="numeric"
                      value={String(targetMonths)}
                      onChange={(e) => setTargetMonths(Number(e.target.value))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Required monthly deposit</Label>
                    <Input value={required > 0 ? fmtCurrency(required, 0) : "—"} readOnly />
                  </div>
                </div>
                <div className="mt-5 text-sm text-muted-foreground">
                  This is the estimated monthly deposit needed to reach your daily target in {targetMonths} months.
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

function SaveScenarioForm({ defaultName, onSave }: { defaultName: string; onSave: (name: string) => void }) {
  const [name, setName] = React.useState(defaultName)
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        onSave(name.trim() || defaultName)
      }}
    >
      <div className="grid gap-2">
        <Label>Name</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} autoFocus />
      </div>
      <DialogFooter>
        <Button type="submit">Save</Button>
      </DialogFooter>
    </form>
  )
}

