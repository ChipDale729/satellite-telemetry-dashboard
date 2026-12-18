import { useEffect, useState } from 'react'
import { createTelemetry, deleteTelemetry, getTelemetry } from './api'
import type { Filters, NewTelemetry, Telemetry } from './api'
import AddTelemetryForm from './components/AddTelemetryForm'
import FilterBar from './components/FilterBar'
import TelemetryTable from './components/TelemetryTable'

export default function App() {
  const [entries, setEntries] = useState<Telemetry[]>([])
  const [filters, setFilters] = useState<Filters>({ satelliteId: '', status: '' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // bumping this re-runs the fetch below, e.g. after adding or deleting
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    // if the filters change before this request finishes, drop its result
    let ignore = false
    const delay = filters.satelliteId ? 250 : 0

    const timer = window.setTimeout(() => {
      setLoading(true)
      getTelemetry(filters)
        .then((data) => {
          if (ignore) return
          setEntries(data)
          setError('')
        })
        .catch((err: Error) => {
          if (!ignore) setError(`Couldn't load telemetry: ${err.message}`)
        })
        .finally(() => {
          if (!ignore) setLoading(false)
        })
    }, delay)

    return () => {
      ignore = true
      window.clearTimeout(timer)
    }
  }, [filters, reloadCount])

  function reload() {
    setReloadCount((count) => count + 1)
  }

  // errors here are shown by the form itself
  async function handleAdd(entry: NewTelemetry) {
    await createTelemetry(entry)
    reload()
  }

  async function handleDelete(id: number) {
    try {
      await deleteTelemetry(id)
      reload()
    } catch (err) {
      setError(`Couldn't delete entry ${id}: ${(err as Error).message}`)
    }
  }

  return (
    <div className="page">
      <header className="header">
        <h1>Satellite Telemetry</h1>
      </header>

      <main className="layout">
        <section className="panel">
          <h2>Add entry</h2>
          <AddTelemetryForm onAdd={handleAdd} />
        </section>

        <section className="panel">
          <h2>Telemetry</h2>
          <FilterBar filters={filters} onChange={setFilters} />
          {error && <p className="error">{error}</p>}
          <TelemetryTable entries={entries} loading={loading} onDelete={handleDelete} />
        </section>
      </main>
    </div>
  )
}
