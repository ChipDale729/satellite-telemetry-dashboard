const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export type HealthStatus = 'healthy' | 'warning' | 'critical'

export const HEALTH_STATUSES: HealthStatus[] = ['healthy', 'warning', 'critical']

export interface Telemetry {
  id: number
  satelliteId: string
  timestamp: string // ISO 8601, always UTC
  altitude: number // km
  velocity: number // km/s
  status: HealthStatus
}

export type NewTelemetry = Omit<Telemetry, 'id'>

export interface Filters {
  satelliteId: string
  status: HealthStatus | '' // '' means all statuses
}

export type SortField = 'timestamp' | 'altitude' | 'velocity'

export interface Sort {
  sortBy: SortField
  order: 'asc' | 'desc'
}

export interface TelemetryPage {
  items: Telemetry[]
  total: number // matching entries across all pages
}

export async function getTelemetry(
  filters: Filters,
  sort: Sort,
  limit: number,
  offset: number,
): Promise<TelemetryPage> {
  const params = new URLSearchParams({
    sortBy: sort.sortBy,
    order: sort.order,
    limit: String(limit),
    offset: String(offset),
  })
  if (filters.satelliteId.trim()) params.set('satelliteId', filters.satelliteId.trim())
  if (filters.status) params.set('status', filters.status)

  const response = await fetch(`${API_URL}/telemetry?${params}`)
  if (!response.ok) throw new Error(await errorMessage(response))
  return response.json()
}

export async function createTelemetry(entry: NewTelemetry): Promise<Telemetry> {
  const response = await fetch(`${API_URL}/telemetry`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entry),
  })
  if (!response.ok) throw new Error(await errorMessage(response))
  return response.json()
}

export async function deleteTelemetry(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/telemetry/${id}`, { method: 'DELETE' })
  if (!response.ok) throw new Error(await errorMessage(response))
}

// FastAPI errors look like { detail: "message" }, or for bad input
// { detail: [{ loc: ["body", "altitude"], msg: "..." }, ...] }
async function errorMessage(response: Response): Promise<string> {
  const body = await response.json().catch(() => null)
  const detail = body?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail
      .map((error) => {
        const field = error.loc?.at(-1)
        return field ? `${field}: ${error.msg}` : error.msg
      })
      .join('; ')
  }
  return `Request failed with status ${response.status}`
}
