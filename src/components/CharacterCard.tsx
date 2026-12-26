import type { Character } from '../api.ts'
import {
  MISSING_ATTRIBUTE_LABELS,
  STATUS_INDICATOR_CLASSES,
  UNKNOWN_STATUS_INDICATOR_CLASS,
} from '../constants.ts'
import { CharacterImage } from './CharacterImage.tsx'

/** The API marks missing data with the word "unknown". */
function withFallback(value: string | null | undefined, fallback: string): string {
  const text = value?.trim()
  return text && text.toLowerCase() !== 'unknown' ? text : fallback
}

export function CharacterCard({ character }: { character: Character }) {
  const name = withFallback(character.name, MISSING_ATTRIBUTE_LABELS.name)
  const status = withFallback(character.status, MISSING_ATTRIBUTE_LABELS.status)
  const species = withFallback(character.species, MISSING_ATTRIBUTE_LABELS.species)
  const gender = withFallback(character.gender, MISSING_ATTRIBUTE_LABELS.gender)
  const location = withFallback(character.location?.name, MISSING_ATTRIBUTE_LABELS.location)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-portal/50 hover:shadow-lg hover:shadow-portal/15">
      <CharacterImage src={character.image} name={name} />
      <div className="flex flex-1 flex-col gap-2 p-4 wrap-anywhere">
        <h2 className="text-lg leading-tight font-semibold">{name}</h2>
        <p className="flex items-center gap-2 text-sm">
          <span
            aria-hidden="true"
            className={`size-2.5 shrink-0 rounded-full ${STATUS_INDICATOR_CLASSES[status] ?? UNKNOWN_STATUS_INDICATOR_CLASS}`}
          />
          <span>{status}</span>
        </p>
        <p className="text-sm text-slate-300">
          {species}
          <span className="mt-0.5 block text-xs text-slate-400">Gender: {gender}</span>
        </p>
        <p className="mt-auto border-t border-white/10 pt-3 text-sm">
          <span className="block text-xs text-slate-400">Location</span>
          {location}
        </p>
      </div>
    </article>
  )
}
