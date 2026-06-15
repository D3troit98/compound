import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { Copy, ExternalLink, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { type SavedScenario } from "@/lib/scenarios"
import { useScenarios } from "@/hooks/use-scenarios"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"

function routeForScenario(s: SavedScenario) {
  if (s.type === "calculator") return `/calculator?load=${encodeURIComponent(s.id)}`
  if (s.type === "compare") return `/compare?load=${encodeURIComponent(s.id)}`
  if (s.type === "projections") return `/projections?load=${encodeURIComponent(s.id)}`
  return `/goals?load=${encodeURIComponent(s.id)}`
}

function formatWhen(iso: string) {
  const d = new Date(iso)
  if (!Number.isFinite(d.getTime())) return iso
  return d.toLocaleString(undefined, { year: "numeric", month: "short", day: "2-digit" })
}

export default function LibraryPage() {
  const { scenarios, remove } = useScenarios()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const highlight = params.get("id")

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Scenario Library</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Saved calculators, comparisons, projections, and goals.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/calculator">New scenario</Link>
        </Button>
      </div>

      <Card className="p-0">
        <div className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scenarios.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-sm text-muted-foreground">
                    No saved scenarios yet.
                  </TableCell>
                </TableRow>
              ) : (
                scenarios.map((s) => (
                  <TableRow key={s.id} className={highlight === s.id ? "bg-muted/40" : ""}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell className="capitalize text-muted-foreground">{s.type}</TableCell>
                    <TableCell className="text-muted-foreground">{formatWhen(s.updatedAt)}</TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Open"
                          onClick={() => navigate(routeForScenario(s))}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Copy link"
                          onClick={async () => {
                            const url = new URL(window.location.href)
                            url.pathname = routeForScenario(s).split("?")[0] ?? url.pathname
                            url.search = routeForScenario(s).split("?")[1] ? `?${routeForScenario(s).split("?")[1]}` : ""
                            await navigator.clipboard.writeText(url.toString())
                            toast.success("Link copied")
                          }}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="icon" variant="ghost" aria-label="Delete">
                              <Trash2 className="h-4 w-4 text-muted-foreground" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete scenario?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This removes <span className="font-medium">{s.name}</span> from your browser.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => {
                                  remove(s.id)
                                  toast.success("Deleted")
                                }}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  )
}

