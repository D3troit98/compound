import { Link } from "react-router-dom"
import { ArrowRight, Calendar, LineChart, Target } from "lucide-react"

import GrowthArt from "@/assets/growth.svg"
import { DEFAULT_ANNUAL_RATE, fmtCurrency } from "@/lib/calculations"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="font-heading text-2xl font-medium leading-none sm:text-3xl">
        {value}
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  )
}

export default function HomePage() {
  const annualPct = (DEFAULT_ANNUAL_RATE * 100).toFixed(1)

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div className="space-y-5">
          <Badge variant="secondary" className="w-fit">
            Daily interest planning
          </Badge>
          <h1 className="font-heading text-4xl font-medium leading-tight tracking-tight sm:text-5xl">
            Model compound growth, plan deposits, hit targets.
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            A focused set of tools for tracking principal growth, projecting daily earnings, and
            comparing deposit strategies over time.
          </p>

          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link to="/calculator">
                Open Calculator <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/projections">View Projections</Link>
            </Button>
          </div>

          <div className="grid gap-4 pt-4 sm:grid-cols-3">
            <Stat label="Example rate" value={`${annualPct}%`} />
            <Stat label="Example principal" value={fmtCurrency(2_402_418, 0)} />
            <Stat label="Example daily" value={fmtCurrency(1032, 0)} />
          </div>
        </div>

        <Card className="overflow-hidden">
          <div className="relative">
            <img
              src={GrowthArt}
              alt="Growth chart illustration"
              className="h-auto w-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/10 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4">
              <div className="grid gap-2 rounded-lg border bg-background/80 p-3 backdrop-blur">
                <div className="text-xs font-medium">Quick start</div>
                <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" /> Schedule deposits
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4" /> Set daily targets
                  </div>
                  <div className="flex items-center gap-2">
                    <LineChart className="h-4 w-4" /> Visualize outcomes
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <div className="text-sm font-medium">Goal Planner</div>
          <div className="mt-1 text-sm text-muted-foreground">
            Answer “When do I reach ₦X/day?” with either a monthly deposit or a target date.
          </div>
          <div className="mt-4">
            <Button asChild size="sm" variant="outline">
              <Link to="/goals">Plan a goal</Link>
            </Button>
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-sm font-medium">Calculator</div>
          <div className="mt-1 text-sm text-muted-foreground">
            Principal, annual rate, deposits, and a projection table with charts.
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-sm font-medium">Compare</div>
          <div className="mt-1 text-sm text-muted-foreground">
            Side-by-side scenarios: no deposits vs. one-time vs. recurring.
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Card className="p-5 md:col-span-2">
          <div className="text-sm font-medium">Projections</div>
          <div className="mt-1 text-sm text-muted-foreground">
            Longer-range projections and a yearly summary for planning.
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline">
              <Link to="/projections">Open projections</Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link to="/library">Open library</Link>
            </Button>
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-sm font-medium">Save Scenarios</div>
          <div className="mt-1 text-sm text-muted-foreground">
            Save your setups and reload them later from the Scenario Library.
          </div>
        </Card>
      </div>
    </div>
  )
}
