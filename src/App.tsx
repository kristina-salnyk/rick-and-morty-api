import { CardGrid } from './components/CardGrid.tsx'
import { CharacterCard } from './components/CharacterCard.tsx'
import { CharacterDialog } from './components/CharacterDialog.tsx'
import { ErrorMessage } from './components/ErrorMessage.tsx'
import { NoResults } from './components/NoResults.tsx'
import { Pagination } from './components/Pagination.tsx'
import { SearchField } from './components/SearchField.tsx'
import { SkeletonGrid } from './components/SkeletonGrid.tsx'
import { ThemeToggle } from './components/ThemeToggle.tsx'
import { useCatalogParams } from './hooks/useCatalogParams.ts'
import { useCharacters } from './hooks/useCharacters.ts'

const toCardButtonId = (characterId: number) => `character-${characterId}`

export default function App() {
  const { name, page, openCharacterId, setPage, setName, openCharacter, closeCharacter } =
    useCatalogParams()
  const { state, totalPages, retry } = useCharacters(name, page)
  const openedCharacter =
    state.status === 'success'
      ? state.data.characters.find((character) => character.id === openCharacterId)
      : undefined

  const goToPage = (nextPage: number) => {
    setPage(nextPage)
    window.scrollTo(0, 0)
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4 py-10">
      <ThemeToggle />
      <header className="mb-10 text-center">
        <h1 className="bg-linear-to-r from-portal to-title-end bg-clip-text pb-2 text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
          Rick and Morty Catalog
        </h1>
        <p className="mt-1 text-ink-soft">Characters from across the multiverse</p>
      </header>
      <main className="flex flex-1 flex-col">
        <SearchField name={name} onSearch={setName} />
        {state.status === 'loading' && <SkeletonGrid />}
        {state.status === 'error' && (
          <ErrorMessage kind={state.kind} onRetry={retry} onGoToFirstPage={() => goToPage(1)} />
        )}
        {state.status === 'success' && state.data.characters.length === 0 && <NoResults />}
        {state.status === 'success' && state.data.characters.length > 0 && (
          <CardGrid>
            {state.data.characters.map((character) => (
              <li key={character.id}>
                <CharacterCard
                  character={character}
                  buttonId={toCardButtonId(character.id)}
                  onOpen={openCharacter}
                />
              </li>
            ))}
          </CardGrid>
        )}
        {totalPages !== null && totalPages > 0 && (
          <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
        )}
      </main>
      {openedCharacter && (
        <CharacterDialog
          key={openedCharacter.id}
          character={openedCharacter}
          returnFocusId={toCardButtonId(openedCharacter.id)}
          onClose={closeCharacter}
        />
      )}
    </div>
  )
}
