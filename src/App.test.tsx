import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { getTelemetry } from './api'
import type { Telemetry } from './api'

vi.mock('./api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./api')>()),
  getTelemetry: vi.fn(),
  createTelemetry: vi.fn(),
  deleteTelemetry: vi.fn(),
}))

const mockGetTelemetry = vi.mocked(getTelemetry)

function makeEntries(count: number): Telemetry[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    satelliteId: `SAT-${i + 1}`,
    timestamp: '2026-12-16T10:00:00Z',
    altitude: 550,
    velocity: 7.6,
    status: 'healthy',
  }))
}

describe('App', () => {
  beforeEach(() => {
    mockGetTelemetry.mockReset()
  })

  it('shows a spinner, then the telemetry', async () => {
    mockGetTelemetry.mockResolvedValue({ items: makeEntries(2), total: 2 })
    render(<App />)

    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument()
    expect(await screen.findByText('SAT-2')).toBeInTheDocument()
    expect(screen.queryByRole('status', { name: 'Loading' })).not.toBeInTheDocument()
  })

  it('shows an error when the API is unreachable', async () => {
    mockGetTelemetry.mockRejectedValue(new Error('Failed to fetch'))
    render(<App />)

    expect(await screen.findByText("Couldn't load telemetry: Failed to fetch")).toBeInTheDocument()
  })

  it('goes back to the first page when a filter changes', async () => {
    mockGetTelemetry.mockResolvedValue({ items: makeEntries(20), total: 45 })
    render(<App />)
    await userEvent.click(await screen.findByRole('button', { name: 'Next' }))
    await waitFor(() => {
      expect(mockGetTelemetry).toHaveBeenLastCalledWith(expect.anything(), expect.anything(), 20, 20)
    })

    const statusFilter = within(screen.getByRole('search')).getByLabelText(/health status/i)
    await userEvent.selectOptions(statusFilter, 'critical')

    await waitFor(() => {
      const [filters, , , offset] = mockGetTelemetry.mock.lastCall!
      expect(filters.status).toBe('critical')
      expect(offset).toBe(0)
    })
  })
})
