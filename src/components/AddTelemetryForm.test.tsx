import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import AddTelemetryForm from './AddTelemetryForm'

async function fillValidForm() {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText(/satellite id/i), 'SAT-001')
  // typing into a datetime-local input doesn't work in jsdom, so set it directly
  fireEvent.change(screen.getByLabelText(/timestamp/i), { target: { value: '2026-12-16T10:00' } })
  await user.type(screen.getByLabelText(/altitude/i), '550')
  await user.type(screen.getByLabelText(/velocity/i), '7.6')
  await user.selectOptions(screen.getByLabelText(/health status/i), 'warning')
  return user
}

describe('AddTelemetryForm', () => {
  it('shows errors and sends nothing when fields are missing', async () => {
    const onAdd = vi.fn()
    render(<AddTelemetryForm onAdd={onAdd} />)

    await userEvent.click(screen.getByRole('button', { name: 'Add entry' }))

    expect(screen.getAllByText('Required')).toHaveLength(2)
    expect(screen.getAllByText('Must be a number greater than 0')).toHaveLength(2)
    expect(onAdd).not.toHaveBeenCalled()
  })

  it('sends the entry and clears the form', async () => {
    const onAdd = vi.fn().mockResolvedValue({ id: 62 })
    render(<AddTelemetryForm onAdd={onAdd} />)
    const user = await fillValidForm()

    await user.click(screen.getByRole('button', { name: 'Add entry' }))

    expect(onAdd).toHaveBeenCalledWith({
      satelliteId: 'SAT-001',
      timestamp: '2026-12-16T10:00:00.000Z',
      altitude: 550,
      velocity: 7.6,
      status: 'warning',
    })
    expect(screen.getByLabelText(/satellite id/i)).toHaveValue('')
    expect(screen.getByText('Added entry 62')).toBeInTheDocument()
  })

  it('shows the API error and keeps what was typed', async () => {
    const onAdd = vi.fn().mockRejectedValue(new Error('altitude: Input should be greater than 0'))
    render(<AddTelemetryForm onAdd={onAdd} />)
    const user = await fillValidForm()

    await user.click(screen.getByRole('button', { name: 'Add entry' }))

    expect(screen.getByText(/couldn't save: altitude/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/satellite id/i)).toHaveValue('SAT-001')
  })
})
