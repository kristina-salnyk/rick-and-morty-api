import type { Character } from '../api.ts'
import { getCharacterTexts } from '../characterTexts.ts'
import { CharacterImage } from './CharacterImage.tsx'
import { CharacterStatus } from './CharacterStatus.tsx'

type Props = {
  character: Character
  /** The dialog returns focus to the button with this id. */
  buttonId: string
  onOpen: (id: number) => void
}

export function CharacterCard({ character, buttonId, onOpen }: Props) {
  const { name, status, species, gender, location } = getCharacterTexts(character)

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-portal/50 hover:shadow-lg hover:shadow-portal/15 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-portal">
      <CharacterImage src={character.image} name={name} />
      <div className="flex flex-1 flex-col gap-2 p-4 wrap-anywhere">
        <h2 className="text-lg leading-tight font-semibold">
          {/* The ::after area makes the whole card clickable. */}
          <button
            id={buttonId}
            type="button"
            aria-haspopup="dialog"
            onClick={() => onOpen(character.id)}
            className="block w-full cursor-pointer text-left outline-none after:absolute after:inset-0"
          >
            {name}
          </button>
        </h2>
        <div className="text-sm">
          <CharacterStatus status={status} />
        </div>
        <p className="text-sm text-ink-soft">
          {species}
          <span className="mt-0.5 block text-xs text-ink-muted">Gender: {gender}</span>
        </p>
        <p className="mt-auto border-t border-line pt-3 text-sm">
          <span className="block text-xs text-ink-muted">Location</span>
          {location}
        </p>
      </div>
    </article>
  )
}
