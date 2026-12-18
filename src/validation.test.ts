import { describe, expect, it } from 'vitest'
import { toNewTelemetry, validate } from './validation'
import type { FormValues } from './validation'

const valid: FormValues = {
  satelliteId: 'SAT-001',
  timestamp: '2026-12-16T10:00',
  altitude: '550',
  velocity: '7.6',
  status: 'healthy',
}

describe('validate', () => {
  it('accepts a valid entry', () => {
    expect(validate(valid)).toEqual({})
  })

  it('requires every field', () => {
    const errors = validate({ ...valid, satelliteId: ' ', timestamp: '', altitude: '', velocity: '' })

    expect(Object.keys(errors).sort()).toEqual(['altitude', 'satelliteId', 'timestamp', 'velocity'])
  })

  it('rejects satellite IDs with spaces or symbols', () => {
    expect(validate({ ...valid, satelliteId: 'SAT 001' }).satelliteId).toBeDefined()
    expect(validate({ ...valid, satelliteId: 'SAT#1' }).satelliteId).toBeDefined()
  })

  it.each(['0', '-5', 'abc', 'Infinity'])('rejects %s as an altitude', (altitude) => {
    expect(validate({ ...valid, altitude }).altitude).toBe('Must be a number greater than 0')
  })
})

describe('toNewTelemetry', () => {
  it('trims the ID, reads the time as UTC and converts numbers', () => {
    expect(toNewTelemetry({ ...valid, satelliteId: ' SAT-001 ' })).toEqual({
      satelliteId: 'SAT-001',
      timestamp: '2026-12-16T10:00:00.000Z',
      altitude: 550,
      velocity: 7.6,
      status: 'healthy',
    })
  })
})
