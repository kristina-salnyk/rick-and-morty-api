import { useCallback, useEffect, useState } from 'react'

function readPage(): number {
  const value = new URLSearchParams(window.location.search).get('page') ?? ''
  const page = /^[1-9]\d*$/.test(value) ? Number(value) : 1
  return Number.isSafeInteger(page) ? page : 1
}

export function usePageParam() {
  const [page, setPageState] = useState(readPage)

  useEffect(() => {
    const onPopState = () => setPageState(readPage())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const setPage = useCallback((nextPage: number) => {
    // A duplicate history entry would make the Back button seem broken.
    if (nextPage === readPage()) return
    const url = new URL(window.location.href)
    url.searchParams.set('page', String(nextPage))
    window.history.pushState(null, '', url)
    setPageState(nextPage)
  }, [])

  return [page, setPage] as const
}
