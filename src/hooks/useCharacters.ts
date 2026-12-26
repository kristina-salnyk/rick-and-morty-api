import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ApiError,
  fetchCharacters,
  getCachedCharacters,
  type CharactersPage,
  type ErrorKind,
} from '../api.ts'
import { PAGE_CHANGE_REQUEST_DELAY_MS } from '../constants.ts'

type State =
  | { status: 'loading' }
  | { status: 'success'; data: CharactersPage }
  | { status: 'error'; kind: ErrorKind }

export function useCharacters(name: string, page: number) {
  const [attempt, setAttempt] = useState(0)
  const [outcome, setOutcome] = useState<{ key: string; state: State } | null>(null)
  const [totalPagesByName, setTotalPagesByName] = useState<ReadonlyMap<string, number>>(new Map())
  const requested = useRef<{ name: string; page: number } | null>(null)

  const key = `${page}:${attempt}:${name}`
  const cached = getCachedCharacters(name, page)
  const isCached = cached !== null

  useEffect(() => {
    // A new search has already waited in the search field.
    const isPageChange = requested.current?.name === name && requested.current.page !== page
    requested.current = { name, page }
    if (isCached) return

    const controller = new AbortController()
    const timer = setTimeout(
      async () => {
        try {
          const data = await fetchCharacters(name, page, controller.signal)
          if (controller.signal.aborted) return
          setTotalPagesByName((current) => new Map(current).set(name, data.totalPages))
          setOutcome({ key, state: { status: 'success', data } })
        } catch (error) {
          if (controller.signal.aborted) return
          const kind = error instanceof ApiError ? error.kind : 'network'
          setOutcome({ key, state: { status: 'error', kind } })
        }
      },
      isPageChange ? PAGE_CHANGE_REQUEST_DELAY_MS : 0,
    )

    return () => {
      clearTimeout(timer)
      controller.abort()
      // Otherwise an old error would show up when the user returns to this page.
      setOutcome(null)
    }
  }, [name, page, key, isCached])

  const retry = useCallback(() => setAttempt((current) => current + 1), [])

  let state: State = { status: 'loading' }
  if (cached) state = { status: 'success', data: cached }
  else if (outcome?.key === key) state = outcome.state

  // The cache can hold a page whose request never finished here, so its total comes first.
  const totalPages = cached?.totalPages ?? totalPagesByName.get(name) ?? null

  return { state, totalPages, retry }
}
