import { useEffect, useState } from 'react'
import { SEARCH_FIELD_LABEL, SEARCH_INPUT_DELAY_MS } from '../constants.ts'

type Props = {
  name: string
  onSearch: (name: string) => void
}

export function SearchField({ name, onSearch }: Props) {
  const [text, setText] = useState(name)
  const [syncedName, setSyncedName] = useState(name)

  // The Back button changes the name from outside. The user's own text is kept as typed.
  if (name !== syncedName) {
    setSyncedName(name)
    if (name !== text.trim()) setText(name)
  }

  useEffect(() => {
    const nextName = text.trim()
    if (nextName === name) return
    const timer = setTimeout(() => onSearch(nextName), SEARCH_INPUT_DELAY_MS)
    return () => clearTimeout(timer)
  }, [text, name, onSearch])

  return (
    <input
      type="search"
      aria-label={SEARCH_FIELD_LABEL}
      placeholder={SEARCH_FIELD_LABEL}
      autoComplete="off"
      value={text}
      onChange={(event) => setText(event.target.value)}
      className="mx-auto mb-8 block w-full max-w-md rounded-full border border-white/15 bg-white/5 px-5 py-2.5 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-portal"
    />
  )
}
