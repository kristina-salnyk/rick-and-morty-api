import { useCallback, useState } from 'react'
import { THEME_STORAGE_KEY } from '../constants.ts'

type Theme = 'dark' | 'light'

/** The script in index.html has already set the attribute. */
function readTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.dataset.themeSwitching = ''
  root.dataset.theme = theme
  // Reading a style applies the new colors while transitions are still off.
  void getComputedStyle(root).color
  delete root.dataset.themeSwitching
}

export function useTheme() {
  const [theme, setTheme] = useState(readTheme)

  const toggleTheme = useCallback(() => {
    const nextTheme = readTheme() === 'dark' ? 'light' : 'dark'
    applyTheme(nextTheme)
    setTheme(nextTheme)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
    } catch {
      // Without storage the theme lasts until the page is reloaded.
    }
  }, [])

  return { theme, toggleTheme }
}
