export type ScenarioType = "calculator" | "compare" | "projections" | "goals"

export type SavedScenario = {
  id: string
  type: ScenarioType
  name: string
  createdAt: string // ISO
  updatedAt: string // ISO
  state: Record<string, unknown>
}

const STORAGE_KEY = "compound.scenarios.v1"

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function loadScenarios(): SavedScenario[] {
  const data = safeParse<SavedScenario[]>(localStorage.getItem(STORAGE_KEY))
  if (!Array.isArray(data)) return []
  return data
}

export function saveScenario(input: Omit<SavedScenario, "id" | "createdAt" | "updatedAt">): SavedScenario {
  const now = new Date().toISOString()
  const next: SavedScenario = {
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    ...input,
  }
  const existing = loadScenarios()
  const all = [next, ...existing]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
  return next
}

export function updateScenario(id: string, patch: Partial<Pick<SavedScenario, "name" | "state">>) {
  const now = new Date().toISOString()
  const existing = loadScenarios()
  const next = existing.map((s) =>
    s.id === id ? { ...s, ...patch, updatedAt: now } : s
  )
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
}

export function deleteScenario(id: string) {
  const existing = loadScenarios()
  const next = existing.filter((s) => s.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
}

export function getScenario(id: string): SavedScenario | null {
  const existing = loadScenarios()
  return existing.find((s) => s.id === id) ?? null
}

