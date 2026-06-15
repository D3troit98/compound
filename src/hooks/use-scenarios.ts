import * as React from "react"

import { deleteScenario, loadScenarios, saveScenario, type SavedScenario, type ScenarioType, updateScenario } from "@/lib/scenarios"

export function useScenarios() {
  const [scenarios, setScenarios] = React.useState<SavedScenario[]>(() => {
    try {
      return loadScenarios()
    } catch {
      return []
    }
  })

  const refresh = React.useCallback(() => {
    setScenarios(loadScenarios())
  }, [])

  const create = React.useCallback(
    (input: { type: ScenarioType; name: string; state: Record<string, unknown> }) => {
      const created = saveScenario(input)
      setScenarios((prev) => [created, ...prev])
      return created
    },
    []
  )

  const remove = React.useCallback((id: string) => {
    deleteScenario(id)
    setScenarios((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const patch = React.useCallback(
    (id: string, next: Partial<Pick<SavedScenario, "name" | "state">>) => {
      updateScenario(id, next)
      setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, ...next, updatedAt: new Date().toISOString() } : s)))
    },
    []
  )

  React.useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== "compound.scenarios.v1") return
      refresh()
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [refresh])

  return { scenarios, refresh, create, remove, patch }
}

