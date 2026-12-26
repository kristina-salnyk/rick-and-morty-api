import { PAGINATION_BUTTON_CLASS, PAGINATION_BUTTON_INACTIVE_CLASS } from '../constants.ts'

type Props = {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

/** Returns page numbers to show; null stands for a gap. */
function getPageItems(page: number, totalPages: number): (number | null)[] {
  const numbers = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((number) => number >= 1 && number <= totalPages)
    .sort((a, b) => a - b)

  return numbers.flatMap((number, index) => {
    const gap = index === 0 ? 0 : number - numbers[index - 1] - 1
    if (gap === 0) return [number]
    return gap === 1 ? [number - 1, number] : [null, number]
  })
}

export function Pagination({ page, totalPages, onChange }: Props) {
  return (
    <nav aria-label="Pagination" className="mt-auto flex flex-wrap items-center justify-center gap-1 pt-10">
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onChange(Math.min(page - 1, totalPages))}
        className={`${PAGINATION_BUTTON_CLASS} ${PAGINATION_BUTTON_INACTIVE_CLASS}`}
      >
        ← <span className="hidden sm:inline">Prev</span>
      </button>
      {getPageItems(page, totalPages).map((item, index) =>
        item === null ? (
          <span key={`gap-${index}`} className="min-w-8 text-center text-ink-muted">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`Page ${item}`}
            aria-current={item === page ? 'page' : undefined}
            onClick={() => onChange(item)}
            className={`${PAGINATION_BUTTON_CLASS} ${item === page ? 'bg-portal font-semibold text-on-portal' : PAGINATION_BUTTON_INACTIVE_CLASS}`}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        aria-label="Next page"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className={`${PAGINATION_BUTTON_CLASS} ${PAGINATION_BUTTON_INACTIVE_CLASS}`}
      >
        <span className="hidden sm:inline">Next</span> →
      </button>
    </nav>
  )
}
