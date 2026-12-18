import { useState } from 'react'
import type { Sort, SortField, Telemetry } from '../api'

interface Props {
  entries: Telemetry[]
  loading: boolean
  sort: Sort
  onSort: (field: SortField) => void
  onDelete: (id: number) => void
}

export default function TelemetryTable({ entries, loading, sort, onSort, onDelete }: Props) {
  const [confirmingId, setConfirmingId] = useState<number | null>(null)

  if (entries.length === 0) {
    // the spinner next to the heading covers the loading case
    return loading ? null : <p className="empty">No telemetry to show.</p>
  }

  function sortLabel(field: SortField, label: string) {
    const arrow = sort.sortBy === field ? (sort.order === 'asc' ? ' ▲' : ' ▼') : ''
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
              <button type="button" className="sort-button" onClick={() => onSort('timestamp')}>
                {sortLabel('timestamp', 'Timestamp (UTC)')}
              </button>
            </th>
            <th className="number">
              <button type="button" className="sort-button" onClick={() => onSort('altitude')}>
                {sortLabel('altitude', 'Altitude (km)')}
              </button>
            </th>
            <th className="number">
              <button type="button" className="sort-button" onClick={() => onSort('velocity')}>
                {sortLabel('velocity', 'Velocity (km/s)')}
              </button>
            </th>
            <th>Health status</th>
            <th className="actions"></th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id}>
              <td className="muted">{entry.id}</td>
              <td>{entry.satelliteId}</td>
              <td>{formatTimestamp(entry.timestamp)}</td>
              <td className="number">{formatNumber(entry.altitude)}</td>
              <td className="number">{formatNumber(entry.velocity)}</td>
              <td>
                <span className={`status status-${entry.status}`}>{entry.status}</span>
              </td>
              <td className="actions">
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
