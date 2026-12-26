const API_URL = 'https://rickandmortyapi.com/api/character'

export const PAGE_SIZE = 12
// The API always returns 20 characters and has no page size parameter.
const API_PAGE_SIZE = 20
const TIMEOUT_MS = 15_000

type Text = string | null | undefined

export type Character = {
  id: number
  name?: Text
  status?: Text
  species?: Text
  gender?: Text
  location?: { name?: Text } | null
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

const cache = new Map<number, ApiPage>()

const toApiPageNumber = (index: number) => Math.floor(index / API_PAGE_SIZE) + 1

/** Indexes of the catalog page's characters in the full list; `end` is exclusive. */
function getRange(page: number, count: number) {
  const start = (page - 1) * PAGE_SIZE
  return { start, end: Math.min(start + PAGE_SIZE, count) }
}

const isText = (value: unknown): value is Text => value == null || typeof value === 'string'

// Attributes may be missing: the card shows a fallback for each of them.
function isCharacter(value: unknown): value is Character {
  const item = value as Character | null
  return (
    typeof item?.id === 'number' &&
    [item.name, item.status, item.species, item.gender, item.location?.name, item.image].every(
      isText,
    )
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
  const remaining = info.count - (apiPage - 1) * API_PAGE_SIZE
  const expected = Math.min(API_PAGE_SIZE, remaining)
  return results.length >= (apiPage === 1 ? Math.max(expected, 1) : expected)
}

async function requestApiPage(apiPage: number, signal: AbortSignal): Promise<ApiPage> {
  let body: unknown

  // AbortSignal.any() is missing in browsers that the rest of the app supports.
  const controller = new AbortController()
  const abort = () => controller.abort()
  let isTimedOut = false
  const timer = setTimeout(() => {
    isTimedOut = true
    abort()
  }, TIMEOUT_MS)
  signal.addEventListener('abort', abort)
  if (signal.aborted) abort()

  try {
    const response = await fetch(`${API_URL}?page=${apiPage}`, {
      // Revalidate, so that a lost connection is not hidden by the HTTP cache.
      cache: 'no-cache',
      signal: controller.signal,
    })
    if (!response.ok) {
      // The first page always exists, so a 404 there means a wrong API address.
      throw new ApiError(response.status === 404 && apiPage > 1 ? 'notFound' : 'http')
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

/** Returns null if the page doesn't exist or some of its data is not loaded yet. */
export function getCachedCharacters(page: number): CharactersPage | null {
  const firstApiPage = toApiPageNumber((page - 1) * PAGE_SIZE)
  const first = cache.get(firstApiPage)
  if (!first) return null

  const { count } = first.info
  const { start, end } = getRange(page, count)
  if (start >= end) return null

  let results = first.results
  // A catalog page can start on one API page and end on the next one.
  if (toApiPageNumber(end - 1) !== firstApiPage) {
    const second = cache.get(firstApiPage + 1)
    if (!second) return null
    results = [...results, ...second.results]
  }

  const offset = (firstApiPage - 1) * API_PAGE_SIZE
  return {
    characters: results.slice(start - offset, end - offset),
    totalPages: Math.ceil(count / PAGE_SIZE),
  }
}

async function loadApiPage(apiPage: number, signal: AbortSignal): Promise<ApiPage> {
  const data = cache.get(apiPage) ?? (await requestApiPage(apiPage, signal))
  cache.set(apiPage, data)
  return data
}

export async function fetchCharacters(page: number, signal: AbortSignal): Promise<CharactersPage> {
  const firstApiPage = toApiPageNumber((page - 1) * PAGE_SIZE)
  const { count } = (await loadApiPage(firstApiPage, signal)).info

  const { start, end } = getRange(page, count)
  // The last API page can exist while the catalog page is already past the end.
  if (start >= end) throw new ApiError('notFound')
  if (toApiPageNumber(end - 1) !== firstApiPage) await loadApiPage(firstApiPage + 1, signal)

  const result = getCachedCharacters(page)
  if (!result) throw new ApiError('format')
  return result
}
