import {
  API_CHARACTERS_PER_PAGE,
  API_REQUEST_TIMEOUT_MS,
  CATALOG_CHARACTERS_PER_PAGE,
  CHARACTERS_API_URL,
} from './constants.ts'

type Text = string | null | undefined

export type Character = {
  id: number
  name?: Text
  status?: Text
  species?: Text
  type?: Text
  gender?: Text
  origin?: { name?: Text } | null
  location?: { name?: Text } | null
  /** URLs of the episodes with this character. */
  episode?: unknown[] | null
  image?: Text
}

export type CharactersPage = {
  characters: Character[]
  totalPages: number
}

type ApiPage = {
  info: { count: number }
  results: Character[]
}

export type ErrorKind = 'network' | 'timeout' | 'http' | 'format' | 'notFound'

export class ApiError extends Error {
  readonly kind: ErrorKind

  constructor(kind: ErrorKind) {
    super(kind)
    this.name = 'ApiError'
    this.kind = kind
  }
}

const cache = new Map<string, ApiPage>()

const toCacheKey = (name: string, apiPage: number) => `${apiPage}:${name}`

const toApiPageNumber = (index: number) => Math.floor(index / API_CHARACTERS_PER_PAGE) + 1

/** Indexes of the catalog page's characters in the full list; `end` is exclusive. */
function getRange(page: number, count: number) {
  const start = (page - 1) * CATALOG_CHARACTERS_PER_PAGE
  return { start, end: Math.min(start + CATALOG_CHARACTERS_PER_PAGE, count) }
}

const isText = (value: unknown): value is Text => value == null || typeof value === 'string'

// Attributes may be missing: the card and the dialog show a fallback for each of them.
function isCharacter(value: unknown): value is Character {
  const item = value as Character | null
  return (
    typeof item?.id === 'number' &&
    [
      item.name,
      item.status,
      item.species,
      item.type,
      item.gender,
      item.origin?.name,
      item.location?.name,
      item.image,
    ].every(isText) &&
    (item.episode == null || Array.isArray(item.episode))
  )
}

function isApiPage(value: unknown): value is ApiPage {
  const page = value as ApiPage | null
  return (
    typeof page?.info?.count === 'number' &&
    Array.isArray(page.results) &&
    page.results.every(isCharacter)
  )
}

/** Detects lists that are shorter than `count` promises; the first page is never empty. */
function isComplete({ info, results }: ApiPage, apiPage: number): boolean {
  const remaining = info.count - (apiPage - 1) * API_CHARACTERS_PER_PAGE
  const expected = Math.min(API_CHARACTERS_PER_PAGE, remaining)
  return results.length >= (apiPage === 1 ? Math.max(expected, 1) : expected)
}

async function requestApiPage(
  name: string,
  apiPage: number,
  signal: AbortSignal,
): Promise<ApiPage> {
  let body: unknown
  const params = new URLSearchParams({ page: String(apiPage) })
  if (name) params.set('name', name)

  // AbortSignal.any() is missing in browsers that the rest of the app supports.
  const controller = new AbortController()
  const abort = () => controller.abort()
  let isTimedOut = false
  const timer = setTimeout(() => {
    isTimedOut = true
    abort()
  }, API_REQUEST_TIMEOUT_MS)
  signal.addEventListener('abort', abort)
  if (signal.aborted) abort()

  try {
    const response = await fetch(`${CHARACTERS_API_URL}?${params}`, {
      // Revalidate, so that a lost connection is not hidden by the HTTP cache.
      cache: 'no-cache',
      signal: controller.signal,
    })
    if (!response.ok) {
      // The first page of the full list always exists, so a 404 there means a wrong API address.
      const canBeMissing = apiPage > 1 || name !== ''
      throw new ApiError(response.status === 404 && canBeMissing ? 'notFound' : 'http')
    }
    body = await response.json()
  } catch (error) {
    if (signal.aborted || error instanceof ApiError) throw error
    if (isTimedOut) throw new ApiError('timeout')
    if (error instanceof SyntaxError) throw new ApiError('format')
    // A rate-limited response (429) has no CORS headers, so it also ends up here.
    throw new ApiError('network')
  } finally {
    clearTimeout(timer)
    signal.removeEventListener('abort', abort)
  }

  if (!isApiPage(body) || !isComplete(body, apiPage)) throw new ApiError('format')
  return body
}

/** An empty `name` means the full catalog. Returns null if the page doesn't exist or some of its data is not loaded yet. */
export function getCachedCharacters(name: string, page: number): CharactersPage | null {
  const firstApiPage = toApiPageNumber((page - 1) * CATALOG_CHARACTERS_PER_PAGE)
  const first = cache.get(toCacheKey(name, firstApiPage))
  if (!first) return null

  const { count } = first.info
  const { start, end } = getRange(page, count)
  if (start >= end) return null

  let results = first.results
  // A catalog page can start on one API page and end on the next one.
  if (toApiPageNumber(end - 1) !== firstApiPage) {
    const second = cache.get(toCacheKey(name, firstApiPage + 1))
    if (!second) return null
    results = [...results, ...second.results]
  }

  const offset = (firstApiPage - 1) * API_CHARACTERS_PER_PAGE
  return {
    characters: results.slice(start - offset, end - offset),
    totalPages: Math.ceil(count / CATALOG_CHARACTERS_PER_PAGE),
  }
}

async function loadApiPage(name: string, apiPage: number, signal: AbortSignal): Promise<ApiPage> {
  const key = toCacheKey(name, apiPage)
  const data = cache.get(key) ?? (await requestApiPage(name, apiPage, signal))
  cache.set(key, data)
  return data
}

/** An empty `name` means the full catalog. A search without matches returns an empty page. */
export async function fetchCharacters(
  name: string,
  page: number,
  signal: AbortSignal,
): Promise<CharactersPage> {
  const firstApiPage = toApiPageNumber((page - 1) * CATALOG_CHARACTERS_PER_PAGE)
  let count: number
  try {
    count = (await loadApiPage(name, firstApiPage, signal)).info.count
  } catch (error) {
    // The API answers 404 when no character has this name.
    if (name && page === 1 && error instanceof ApiError && error.kind === 'notFound') {
      return { characters: [], totalPages: 0 }
    }
    throw error
  }

  const { start, end } = getRange(page, count)
  // The last API page can exist while the catalog page is already past the end.
  if (start >= end) throw new ApiError('notFound')
  if (toApiPageNumber(end - 1) !== firstApiPage) {
    await loadApiPage(name, firstApiPage + 1, signal)
  }

  const result = getCachedCharacters(name, page)
  if (!result) throw new ApiError('format')
  return result
}
