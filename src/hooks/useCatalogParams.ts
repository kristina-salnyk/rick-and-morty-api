import { useCallback, useEffect, useState } from 'react'

type CatalogParams = {
  /** Searched character name; an empty string means the full catalog. */
  name: string
  page: number
}

function readParams(): CatalogParams {
  const params = new URLSearchParams(window.location.search)
  const value = params.get('page') ?? ''
  const page = /^[1-9]\d*$/.test(value) ? Number(value) : 1
  return {
    name: (params.get('name') ?? '').trim(),
    page: Number.isSafeInteger(page) ? page : 1,
  }
}

export function useCatalogParams() {
  const [params, setParams] = useState(readParams)

  useEffect(() => {
    const onPopState = () => setParams(readParams())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const setPage = useCallback((nextPage: number) => {
    // A duplicate history entry would make the Back button seem broken.
    if (nextPage === readParams().page) return
    const url = new URL(window.location.href)
    url.searchParams.set('page', String(nextPage))
    window.history.pushState(null, '', url)
    setParams(readParams())
  }, [])

  /** Starts a new search, always from the first page. */
  const setName = useCallback((nextName: string) => {
    if (nextName === readParams().name) return
    const url = new URL(window.location.href)
    url.searchParams.delete('page')
    if (nextName) url.searchParams.set('name', nextName)
    else url.searchParams.delete('name')
    window.history.pushState(null, '', url)
    setParams(readParams())
  }, [])

  return { ...params, setPage, setName }
}
