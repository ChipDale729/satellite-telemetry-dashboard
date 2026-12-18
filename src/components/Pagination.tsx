interface Props {
  offset: number
  pageSize: number
  total: number
  onChange: (offset: number) => void
}

export default function Pagination({ offset, pageSize, total, onChange }: Props) {
  if (total <= pageSize) return null

  const page = Math.floor(offset / pageSize) + 1
  const pageCount = Math.ceil(total / pageSize)

  return (
    <div className="pagination">
      <button type="button" onClick={() => onChange(offset - pageSize)} disabled={page === 1}>
        Previous
      </button>
      <span>
        Page {page} of {pageCount}
      </span>
      <button
        type="button"
        onClick={() => onChange(offset + pageSize)}
        disabled={page === pageCount}
      >
        Next
      </button>
    </div>
  )
}
