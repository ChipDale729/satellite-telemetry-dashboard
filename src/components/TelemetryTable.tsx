import { useState } from 'react'
import type { Telemetry } from '../api'

type SortField = 'timestamp' | 'altitude' | 'velocity'

interface Props {
  entries: Telemetry[]
  loading: boolean
  onDelete: (id: number) => void
}

export default function TelemetryTable({ entries, loading, onDelete }: Props) {
  const [sortBy, setSortBy] = useState<SortField>('timestamp')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [confirmingId, setConfirmingId] = useState<number | null>(null)

  function toggleSort(field: SortField) {
    if (sortBy === field) {
      setSortDir((dir) => (dir === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(field)
      setSortDir(field === 'timestamp' ? 'desc' : 'asc')
    }
  }

  if (loading && entries.length === 0) {
    return <p className="empty">Loading telemetry...</p>
  }

  if (entries.length === 0) {
    return <p className="empty">No telemetry to show.</p>
  }

  const sorted = [...entries].sort((a, b) => {
    const cmp =
      sortBy === 'timestamp'
        ? Date.parse(a.timestamp) - Date.parse(b.timestamp)
        : a[sortBy] - b[sortBy]
    return sortDir === 'asc' ? cmp : -cmp
  })

  function sortLabel(field: SortField, label: string) {
    const arrow = sortBy === field ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''
    return `${label}${arrow}`
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Satellite ID</th>
            <th>
              <button type="button" className="sort-button" onClick={() => toggleSort('timestamp')}>
                {sortLabel('timestamp', 'Timestamp (UTC)')}
              </button>
            </th>
            <th className="number">
              <button type="button" className="sort-button" onClick={() => toggleSort('altitude')}>
                {sortLabel('altitude', 'Altitude (km)')}
              </button>
            </th>
            <th className="number">
              <button type="button" className="sort-button" onClick={() => toggleSort('velocity')}>
                {sortLabel('velocity', 'Velocity (km/s)')}
              </button>
            </th>
            <th>Health status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((entry) => (
            <tr key={entry.id}>
              <td className="muted">{entry.id}</td>
              <td>{entry.satelliteId}</td>
              <td>{formatTimestamp(entry.timestamp)}</td>
              <td className="number">{formatNumber(entry.altitude)}</td>
              <td className="number">{formatNumber(entry.velocity)}</td>
              <td>
                <span className={`status status-${entry.status}`}>{entry.status}</span>
              </td>
              <td>
                {confirmingId === entry.id ? (
                  <span className="row-actions">
                    <button
                      type="button"
                      className="confirm-delete-button"
                      onClick={() => {
                        setConfirmingId(null)
                        onDelete(entry.id)
                      }}
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      className="cancel-button"
                      onClick={() => setConfirmingId(null)}
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => setConfirmingId(entry.id)}
                  >
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// "2026-12-16T10:00:00Z" -> "2026-12-16 10:00:00"
function formatTimestamp(iso: string): string {
  return new Date(iso).toISOString().slice(0, 19).replace('T', ' ')
}

function formatNumber(value: number): string {
  return value.toLocaleString('en-US', { maximumFractionDigits: 3 })
}
