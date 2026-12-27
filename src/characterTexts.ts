import type { Character } from './api.ts'
import { MISSING_ATTRIBUTE_LABELS } from './constants.ts'

/** The API marks missing data with the word "unknown". */
function withFallback(value: string | null | undefined, fallback: string): string {
  const text = value?.trim()
  return text && text.toLowerCase() !== 'unknown' ? text : fallback
}

/** Returns the character's attributes ready to show; missing ones are replaced with labels. */
export function getCharacterTexts(character: Character) {
  return {
    name: withFallback(character.name, MISSING_ATTRIBUTE_LABELS.name),
    status: withFallback(character.status, MISSING_ATTRIBUTE_LABELS.status),
    species: withFallback(character.species, MISSING_ATTRIBUTE_LABELS.species),
    type: withFallback(character.type, MISSING_ATTRIBUTE_LABELS.type),
    gender: withFallback(character.gender, MISSING_ATTRIBUTE_LABELS.gender),
    origin: withFallback(character.origin?.name, MISSING_ATTRIBUTE_LABELS.origin),
    location: withFallback(character.location?.name, MISSING_ATTRIBUTE_LABELS.location),
    episodes: withFallback(
      character.episode?.length.toString(),
      MISSING_ATTRIBUTE_LABELS.episodes,
    ),
  }
}
