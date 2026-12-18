import type { HealthStatus, NewTelemetry } from './api'

// inputs give us strings; numbers are converted on submit
export interface FormValues {
  satelliteId: string
  timestamp: string // from <input type="datetime-local">, e.g. "2026-12-16T10:00"
  altitude: string
  velocity: string
  status: HealthStatus
}

export type FormErrors = Partial<Record<keyof FormValues, string>>

export function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}

  if (!values.satelliteId.trim()) {
    errors.satelliteId = 'Required'
  } else if (!/^[A-Za-z0-9_-]{1,64}$/.test(values.satelliteId.trim())) {
    errors.satelliteId = 'Up to 64 letters, numbers, - or _'
  }

  if (!values.timestamp) {
    errors.timestamp = 'Required'
  } else if (Number.isNaN(Date.parse(values.timestamp + 'Z'))) {
    errors.timestamp = 'Enter a valid date and time'
  }

  if (!isPositiveNumber(values.altitude)) {
    errors.altitude = 'Must be a number greater than 0'
  }

  if (!isPositiveNumber(values.velocity)) {
    errors.velocity = 'Must be a number greater than 0'
  }

  return errors
}

export function toNewTelemetry(values: FormValues): NewTelemetry {
  return {
    satelliteId: values.satelliteId.trim(),
    // datetime-local has no timezone; the form is labelled UTC, so add the Z
    timestamp: new Date(values.timestamp + 'Z').toISOString(),
    altitude: Number(values.altitude),
    velocity: Number(values.velocity),
    status: values.status,
  }
}

function isPositiveNumber(text: string): boolean {
  const value = Number(text)
  return text.trim() !== '' && Number.isFinite(value) && value > 0
}
