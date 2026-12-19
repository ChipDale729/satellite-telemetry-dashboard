import { useState } from 'react'
import type { FormEvent } from 'react'
import { HEALTH_STATUSES } from '../api'
import type { HealthStatus, NewTelemetry, Telemetry } from '../api'
import { toNewTelemetry, validate } from '../validation'
import type { FormErrors, FormValues } from '../validation'

const EMPTY_FORM: FormValues = {
  satelliteId: '',
  timestamp: '',
  altitude: '',
  velocity: '',
  status: 'healthy',
}

interface Props {
  onAdd: (entry: NewTelemetry) => Promise<Telemetry>
}

export default function AddTelemetryForm({ onAdd }: Props) {
  const [values, setValues] = useState<FormValues>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState('')
  // the new row may be hidden by a filter or on another page, so say it worked
  const [savedMessage, setSavedMessage] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    const newErrors = validate(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSaving(true)
    setSubmitError('')
    setSavedMessage('')
    try {
      const saved = await onAdd(toNewTelemetry(values))
      setValues(EMPTY_FORM)
      setSavedMessage(`Added entry ${saved.id}`)
    } catch (err) {
      setSubmitError(`Couldn't save: ${(err as Error).message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    // noValidate: show our own messages instead of the browser's popups
    <form className="add-form" onSubmit={handleSubmit} noValidate>
      <label>
        Satellite ID
        <input
          value={values.satelliteId}
          onChange={(e) => setValues({ ...values, satelliteId: e.target.value })}
          placeholder="SAT-001"
        />
        {errors.satelliteId && <span className="field-error">{errors.satelliteId}</span>}
      </label>

      <label>
        Timestamp (UTC)
        <input
          type="datetime-local"
          step="1"
          value={values.timestamp}
          onChange={(e) => setValues({ ...values, timestamp: e.target.value })}
        />
        {errors.timestamp && <span className="field-error">{errors.timestamp}</span>}
      </label>

      <label>
        Altitude (km)
        <input
          type="number"
          step="any"
          value={values.altitude}
          onChange={(e) => setValues({ ...values, altitude: e.target.value })}
          placeholder="550"
        />
        {errors.altitude && <span className="field-error">{errors.altitude}</span>}
      </label>

      <label>
        Velocity (km/s)
        <input
          type="number"
          step="any"
          value={values.velocity}
          onChange={(e) => setValues({ ...values, velocity: e.target.value })}
          placeholder="7.6"
        />
        {errors.velocity && <span className="field-error">{errors.velocity}</span>}
      </label>

      <label>
        Health status
        <select
          value={values.status}
          onChange={(e) => setValues({ ...values, status: e.target.value as HealthStatus })}
        >
          {HEALTH_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>

      {submitError && <p className="error">{submitError}</p>}
      {savedMessage && <p className="success">{savedMessage}</p>}

      <button type="submit" disabled={saving}>
        {saving ? 'Saving...' : 'Add entry'}
      </button>
    </form>
  )
}
