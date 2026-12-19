import { useEffect, useState } from 'react'
import { createTelemetry, deleteTelemetry, getTelemetry } from './api'
import type { Filters, NewTelemetry, Sort, SortField, Telemetry } from './api'
import AddTelemetryForm from './components/AddTelemetryForm'
import FilterBar from './components/FilterBar'
import Pagination from './components/Pagination'
import Spinner from './components/Spinner'
import TelemetryTable from './components/TelemetryTable'

const PAGE_SIZE = 20

export default function App() {
  const [entries, setEntries] = useState<Telemetry[]>([])
  const [total, setTotal] = useState(0)
  const [filters, setFilters] = useState<Filters>({ satelliteId: '', status: '' })
  const [sort, setSort] = useState<Sort>({ sortBy: 'timestamp', order: 'desc' })
  const [offset, setOffset] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // bumping this re-runs the fetch below, e.g. after adding or deleting
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    // if anything changes before this request finishes, drop its result
    let ignore = false
    const delay = filters.satelliteId ? 250 : 0

    const timer = window.setTimeout(() => {
      setLoading(true)
      getTelemetry(filters, sort, PAGE_SIZE, offset)
        .then((page) => {
          if (ignore) return
          // deleting the last row on a page leaves it empty, so step back a page
          if (page.items.length === 0 && offset > 0) {
            setOffset(Math.max(0, offset - PAGE_SIZE))
            return
          }
          setEntries(page.items)
          setTotal(page.total)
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
  }, [filters, sort, offset, reloadCount])

  function reload() {
    setReloadCount((count) => count + 1)
  }

  // new filters or a new sort start again from the first page
  function handleFiltersChange(newFilters: Filters) {
    setFilters(newFilters)
    setOffset(0)
  }

  function handleSort(field: SortField) {
    if (sort.sortBy === field) {
      setSort({ sortBy: field, order: sort.order === 'asc' ? 'desc' : 'asc' })
    } else {
      setSort({ sortBy: field, order: field === 'timestamp' ? 'desc' : 'asc' })
    }
    setOffset(0)
  }

  // errors here are shown by the form itself
  async function handleAdd(entry: NewTelemetry) {
    const saved = await createTelemetry(entry)
    reload()
    return saved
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
          <div className="panel-heading">
            <h2>Telemetry</h2>
            {loading && <Spinner />}
          </div>
          <FilterBar filters={filters} onChange={handleFiltersChange} />
          {error && <p className="error">{error}</p>}
          <TelemetryTable
            entries={entries}
            loading={loading}
            sort={sort}
            onSort={handleSort}
            onDelete={handleDelete}
          />
          <Pagination offset={offset} pageSize={PAGE_SIZE} total={total} onChange={setOffset} />
        </section>
      </main>
    </div>
  )
}
