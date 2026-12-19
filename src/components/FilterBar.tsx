import { HEALTH_STATUSES } from '../api'
import type { Filters, HealthStatus } from '../api'

interface Props {
  filters: Filters
  onChange: (filters: Filters) => void
}

export default function FilterBar({ filters, onChange }: Props) {
  return (
    <div className="filters" role="search">
      <label>
        Satellite ID
        <input
          value={filters.satelliteId}
          onChange={(e) => onChange({ ...filters, satelliteId: e.target.value })}
          placeholder="e.g. SAT-001"
        />
      </label>

      <label>
        Health status
        <select
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value as HealthStatus | '' })}
        >
          <option value="">All</option>
          {HEALTH_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
