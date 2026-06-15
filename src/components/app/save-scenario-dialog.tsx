import * as React from "react"
import { Save } from "lucide-react"
import { toast } from "sonner"

import type { ScenarioType } from "@/lib/scenarios"
import { useScenarios } from "@/hooks/use-scenarios"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function SaveScenarioDialog({
  type,
  defaultName,
  getState,
}: {
  type: ScenarioType
  defaultName: string
  getState: () => Record<string, unknown>
}) {
  const { create } = useScenarios()
  const [name, setName] = React.useState(defaultName)
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    if (open) setName(defaultName)
  }, [open, defaultName])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Save className="mr-2 h-4 w-4" /> Save
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save scenario</DialogTitle>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            const finalName = name.trim() || defaultName
            create({ type, name: finalName, state: getState() })
            setOpen(false)
            toast.success("Saved", { description: finalName })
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
      </DialogContent>
    </Dialog>
  )
}

