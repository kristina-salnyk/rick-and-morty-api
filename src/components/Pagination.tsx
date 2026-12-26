type Props = {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

const BUTTON =
  'h-9 min-w-8 cursor-pointer rounded-lg px-1 text-sm transition focus-visible:outline-2 focus-visible:outline-portal disabled:cursor-not-allowed disabled:opacity-40 sm:min-w-9 sm:px-2'
const INACTIVE = 'bg-white/5 enabled:hover:bg-white/15'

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
        className={`${BUTTON} ${INACTIVE}`}
      >
        ← <span className="hidden sm:inline">Prev</span>
      </button>
      {getPageItems(page, totalPages).map((item, index) =>
        item === null ? (
          <span key={`gap-${index}`} className="min-w-8 text-center text-slate-400">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`Page ${item}`}
            aria-current={item === page ? 'page' : undefined}
            onClick={() => onChange(item)}
            className={`${BUTTON} ${item === page ? 'bg-portal font-semibold text-space' : INACTIVE}`}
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
        className={`${BUTTON} ${INACTIVE}`}
      >
        <span className="hidden sm:inline">Next</span> →
      </button>
    </nav>
  )
}
