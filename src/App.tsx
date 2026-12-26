import { CardGrid } from './components/CardGrid.tsx'
import { CharacterCard } from './components/CharacterCard.tsx'
import { ErrorMessage } from './components/ErrorMessage.tsx'
import { Pagination } from './components/Pagination.tsx'
import { SkeletonGrid } from './components/SkeletonGrid.tsx'
import { useCharacters } from './hooks/useCharacters.ts'
import { usePageParam } from './hooks/usePageParam.ts'

export default function App() {
  const [page, setPage] = usePageParam()
  const { state, totalPages, retry } = useCharacters(page)

  const goToPage = (nextPage: number) => {
    setPage(nextPage)
    window.scrollTo(0, 0)
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4 py-10">
      <header className="mb-10 text-center">
        <h1 className="bg-linear-to-r from-portal to-teal-300 bg-clip-text pb-2 text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
          Rick and Morty Catalog
        </h1>
        <p className="mt-1 text-slate-300">Characters from across the multiverse</p>
      </header>
      <main className="flex flex-1 flex-col">
        {state.status === 'loading' && <SkeletonGrid />}
        {state.status === 'error' && (
          <ErrorMessage kind={state.kind} onRetry={retry} onGoToFirstPage={() => goToPage(1)} />
        )}
        {state.status === 'success' && (
          <CardGrid>
            {state.data.characters.map((character) => (
              <li key={character.id}>
                <CharacterCard character={character} />
              </li>
            ))}
          </CardGrid>
        )}
        {totalPages !== null && (
          <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
        )}
      </main>
    </div>
  )
}
