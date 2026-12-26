import type { ReactNode } from 'react'
import { THEME_TOGGLE_LABEL } from '../constants.ts'
import { useTheme } from '../hooks/useTheme.ts'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      role="switch"
      aria-label={THEME_TOGGLE_LABEL}
      aria-checked={isDark}
      onClick={toggleTheme}
      className="fixed top-1 right-3 z-10 flex cursor-pointer gap-1 rounded-full border border-line-strong bg-nebula p-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-portal md:top-4 md:right-4"
    >
      <Icon isActive={!isDark}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
      </Icon>
      <Icon isActive={isDark}>
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
      </Icon>
    </button>
  )
}

/** The active icon sits on the green thumb. */
function Icon({ isActive, children }: { isActive: boolean; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={`rounded-full p-1 ${isActive ? 'bg-portal text-on-portal' : 'text-ink-muted'}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </span>
  )
}
