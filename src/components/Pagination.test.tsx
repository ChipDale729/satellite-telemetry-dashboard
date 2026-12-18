import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Pagination from './Pagination'

describe('Pagination', () => {
  it('is hidden when everything fits on one page', () => {
    const { container } = render(
      <Pagination offset={0} pageSize={20} total={20} onChange={vi.fn()} />,
    )

    expect(container).toBeEmptyDOMElement()
  })

  it('shows the current page and moves forward', async () => {
    const onChange = vi.fn()
    render(<Pagination offset={0} pageSize={20} total={45} onChange={onChange} />)

    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(onChange).toHaveBeenCalledWith(20)
  })

  it('disables Next on the last page', () => {
    render(<Pagination offset={40} pageSize={20} total={45} onChange={vi.fn()} />)

    expect(screen.getByText('Page 3 of 3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  })
})
