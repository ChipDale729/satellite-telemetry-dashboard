import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createTelemetry, deleteTelemetry, getTelemetry } from './api'
import type { Filters, Sort } from './api'

const noFilters: Filters = { satelliteId: '', status: '' }
const newestFirst: Sort = { sortBy: 'timestamp', order: 'desc' }

const mockFetch = vi.fn()

function jsonResponse(body: unknown, status: number) {
  return new Response(JSON.stringify(body), { status })
}

function requestedUrl() {
  return new URL(mockFetch.mock.lastCall![0])
}

beforeEach(() => {
  vi.stubGlobal('fetch', mockFetch)
})

afterEach(() => {
  mockFetch.mockReset()
  vi.unstubAllGlobals()
})

describe('getTelemetry', () => {
  it('sends sort and page params and leaves out empty filters', async () => {
    mockFetch.mockResolvedValue(jsonResponse({ items: [], total: 0 }, 200))

    await getTelemetry(noFilters, { sortBy: 'altitude', order: 'asc' }, 20, 40)

    const { pathname, searchParams } = requestedUrl()
    expect(pathname).toBe('/telemetry')
    expect(Object.fromEntries(searchParams)).toEqual({
      sortBy: 'altitude',
      order: 'asc',
      limit: '20',
      offset: '40',
    })
  })

  it('sends the satellite ID without surrounding spaces, and the status', async () => {
    mockFetch.mockResolvedValue(jsonResponse({ items: [], total: 0 }, 200))

    await getTelemetry({ satelliteId: '  SAT-001 ', status: 'critical' }, newestFirst, 20, 0)

    const { searchParams } = requestedUrl()
    expect(searchParams.get('satelliteId')).toBe('SAT-001')
    expect(searchParams.get('status')).toBe('critical')
  })

  it('treats a whitespace-only satellite ID as no filter', async () => {
    mockFetch.mockResolvedValue(jsonResponse({ items: [], total: 0 }, 200))

    await getTelemetry({ satelliteId: '   ', status: '' }, newestFirst, 20, 0)

    expect(requestedUrl().searchParams.has('satelliteId')).toBe(false)
  })

  it('returns the page from the response', async () => {
    const page = { items: [], total: 7 }
    mockFetch.mockResolvedValue(jsonResponse(page, 200))

    expect(await getTelemetry(noFilters, newestFirst, 20, 0)).toEqual(page)
  })
})

describe('error messages', () => {
  it('uses the detail string from the API', async () => {
    mockFetch.mockResolvedValue(jsonResponse({ detail: 'Telemetry 5 not found' }, 404))

    await expect(deleteTelemetry(5)).rejects.toThrow('Telemetry 5 not found')
  })

  it('names each invalid field from a validation error', async () => {
    mockFetch.mockResolvedValue(
      jsonResponse(
        {
          detail: [
            { loc: ['body', 'altitude'], msg: 'Input should be greater than 0' },
            { loc: ['body', 'status'], msg: 'Input should be healthy, warning or critical' },
          ],
        },
        422,
      ),
    )

    await expect(
      createTelemetry({
        satelliteId: 'SAT-001',
        timestamp: '2026-12-16T10:00:00Z',
        altitude: -1,
        velocity: 7.6,
        status: 'healthy',
      }),
    ).rejects.toThrow(
      'altitude: Input should be greater than 0; status: Input should be healthy, warning or critical',
    )
  })

  it('shows the message alone when a validation error has no location', async () => {
    mockFetch.mockResolvedValue(jsonResponse({ detail: [{ msg: 'Invalid request' }] }, 422))

    await expect(getTelemetry(noFilters, newestFirst, 20, 0)).rejects.toThrow('Invalid request')
  })

  it('falls back to the status code when the body is not JSON', async () => {
    mockFetch.mockResolvedValue(new Response('<html>Bad gateway</html>', { status: 502 }))

    await expect(getTelemetry(noFilters, newestFirst, 20, 0)).rejects.toThrow(
      'Request failed with status 502',
    )
  })

  it('passes along a network failure', async () => {
    mockFetch.mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(getTelemetry(noFilters, newestFirst, 20, 0)).rejects.toThrow('Failed to fetch')
  })
})

describe('deleteTelemetry', () => {
  it('sends a DELETE for the id and resolves on 204', async () => {
    mockFetch.mockResolvedValue(new Response(null, { status: 204 }))

    await expect(deleteTelemetry(12)).resolves.toBeUndefined()

    expect(requestedUrl().pathname).toBe('/telemetry/12')
    expect(mockFetch.mock.lastCall![1]).toMatchObject({ method: 'DELETE' })
  })
})
