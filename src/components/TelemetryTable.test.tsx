import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Sort, Telemetry } from '../api'
import TelemetryTable from './TelemetryTable'

const entry: Telemetry = {
  id: 7,
  satelliteId: 'SAT-001',
  timestamp: '2026-12-16T10:00:00Z',
  altitude: 35786.123,
  velocity: 3.07,
  status: 'critical',
}

const newestFirst: Sort = { sortBy: 'timestamp', order: 'desc' }

function renderTable(props: Partial<Parameters<typeof TelemetryTable>[0]> = {}) {
  const onSort = vi.fn()
  const onDelete = vi.fn()
  render(
    <TelemetryTable
      entries={[entry]}
      loading={false}
      sort={newestFirst}
      onSort={onSort}
      onDelete={onDelete}
      {...props}
    />,
  )
  return { onSort, onDelete }
}

describe('TelemetryTable', () => {
  it('shows a row per entry', () => {
    renderTable()

    expect(screen.getByText('SAT-001')).toBeInTheDocument()
    expect(screen.getByText('2026-12-16 10:00:00')).toBeInTheDocument()
    expect(screen.getByText('35,786.123')).toBeInTheDocument()
    expect(screen.getByText('critical')).toBeInTheDocument()
  })

  it('says when there is nothing to show', () => {
    renderTable({ entries: [] })

    expect(screen.getByText('No telemetry to show.')).toBeInTheDocument()
  })

  it('does not say "no telemetry" while still loading', () => {
    renderTable({ entries: [], loading: true })

    expect(screen.queryByText('No telemetry to show.')).not.toBeInTheDocument()
  })

  it('only deletes after the delete is confirmed', async () => {
    const { onDelete } = renderTable()

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onDelete).not.toHaveBeenCalled()

    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }))
    expect(onDelete).toHaveBeenCalledWith(7)
  })

  it('cancelling a delete keeps the entry', async () => {
    const { onDelete } = renderTable()

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onDelete).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument()
  })

  it('asks to sort when a column header is clicked', async () => {
    const { onSort } = renderTable()

    await userEvent.click(screen.getByRole('button', { name: /altitude/i }))

    expect(onSort).toHaveBeenCalledWith('altitude')
  })

  it('marks the sorted column', () => {
    renderTable({ sort: { sortBy: 'velocity', order: 'asc' } })

    expect(screen.getByRole('button', { name: 'Velocity (km/s) ▲' })).toBeInTheDocument()
  })
})
