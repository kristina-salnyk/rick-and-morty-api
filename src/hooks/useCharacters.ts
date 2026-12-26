import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ApiError,
  fetchCharacters,
  getCachedCharacters,
  type CharactersPage,
  type ErrorKind,
} from '../api.ts'

// Skips requests for pages that the user only flips through.
const PAGE_CHANGE_DELAY_MS = 300

type State =
  | { status: 'loading' }
  | { status: 'success'; data: CharactersPage }
  | { status: 'error'; kind: ErrorKind }

export function useCharacters(page: number) {
  const [attempt, setAttempt] = useState(0)
  const [outcome, setOutcome] = useState<{ key: string; state: State } | null>(null)
  const [totalPages, setTotalPages] = useState<number | null>(null)
  const requestedPage = useRef<number | null>(null)

  const key = `${page}:${attempt}`
  const cached = getCachedCharacters(page)
  const isCached = cached !== null

  useEffect(() => {
    const isPageChange = requestedPage.current !== null && requestedPage.current !== page
    requestedPage.current = page
    if (isCached) return

    const controller = new AbortController()
    const timer = setTimeout(
      async () => {
        try {
          const data = await fetchCharacters(page, controller.signal)
          if (controller.signal.aborted) return
          setTotalPages(data.totalPages)
          setOutcome({ key, state: { status: 'success', data } })
        } catch (error) {
          if (controller.signal.aborted) return
          const kind = error instanceof ApiError ? error.kind : 'network'
          setOutcome({ key, state: { status: 'error', kind } })
        }
      },
      isPageChange ? PAGE_CHANGE_DELAY_MS : 0,
    )

    return () => {
      clearTimeout(timer)
      controller.abort()
      // Otherwise an old error would show up when the user returns to this page.
      setOutcome(null)
    }
  }, [page, key, isCached])

  const retry = useCallback(() => setAttempt((current) => current + 1), [])

  let state: State = { status: 'loading' }
  if (cached) state = { status: 'success', data: cached }
  else if (outcome?.key === key) state = outcome.state

  return { state, totalPages, retry }
}
