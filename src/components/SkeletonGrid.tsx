import { CATALOG_CHARACTERS_PER_PAGE } from '../constants.ts'
import { CardGrid } from './CardGrid.tsx'

export function SkeletonGrid() {
  return (
    <div role="status">
      <p className="mb-5 flex items-center justify-center gap-3 text-ink-soft">
        <span
          aria-hidden="true"
          className="size-5 animate-spin rounded-full border-2 border-portal/25 border-t-portal"
        />
        Loading characters…
      </p>
      <div aria-hidden="true">
        <CardGrid>
          {Array.from({ length: CATALOG_CHARACTERS_PER_PAGE }, (_, index) => (
            <li
              key={index}
              className="animate-pulse overflow-hidden rounded-2xl border border-line bg-surface"
            >
              <div className="aspect-square bg-skeleton-image" />
              <div className="space-y-3 p-4">
                <div className="h-5 w-3/4 rounded bg-skeleton-text" />
                <div className="h-4 w-1/3 rounded bg-skeleton-text" />
                <div className="h-4 w-1/2 rounded bg-skeleton-text" />
                <div className="h-4 w-2/3 rounded bg-skeleton-text" />
              </div>
            </li>
          ))}
        </CardGrid>
      </div>
    </div>
  )
}
