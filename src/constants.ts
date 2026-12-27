import type { ErrorKind } from './api.ts'

// API

export const CHARACTERS_API_URL = 'https://rickandmortyapi.com/api/character'
// The API always returns 20 characters and has no page size parameter.
export const API_CHARACTERS_PER_PAGE = 20
export const API_REQUEST_TIMEOUT_MS = 15_000

// Catalog

export const CATALOG_CHARACTERS_PER_PAGE = 12
// Skips requests for pages that the user only flips through.
export const PAGE_CHANGE_REQUEST_DELAY_MS = 300

// Search

// Skips requests for names that the user is still typing.
export const SEARCH_INPUT_DELAY_MS = 400
export const SEARCH_FIELD_LABEL = 'Search characters by name'
export const NO_RESULTS_MESSAGE = 'No characters found'

// Images

export const IMAGE_SIZE_PX = 300
export const IMAGE_PRELOAD_MARGIN = '100px'
export const IMAGE_MAX_RETRIES = 2
// The API blocks a client for about 10 seconds after too many requests.
export const IMAGE_RETRY_DELAY_MS = 10_000

// Theme

// The script in index.html reads the same key before the first paint.
export const THEME_STORAGE_KEY = 'theme'
export const THEME_TOGGLE_LABEL = 'Dark theme'

// Texts

export const CLOSE_DIALOG_LABEL = 'Close'

export const ERROR_MESSAGES: Record<ErrorKind, { title: string; text: string }> = {
  network: {
    title: 'Lost connection to the multiverse',
    text: 'Check your internet connection. If you opened many pages quickly, wait 10 seconds and try again.',
  },
  timeout: {
    title: 'The server is taking too long',
    text: 'The request timed out. Try again in a moment.',
  },
  http: {
    title: 'The server returned an error',
    text: 'The characters could not be loaded. Try again in a moment.',
  },
  format: {
    title: 'Unexpected response from the server',
    text: 'The character data could not be read. Try again in a moment.',
  },
  notFound: {
    title: "This page doesn't exist",
    text: 'There are no characters in this part of the multiverse.',
  },
}

export const MISSING_ATTRIBUTE_LABELS = {
  name: 'Unnamed character',
  status: 'Status unconfirmed',
  species: 'Unidentified species',
  type: 'Not specified',
  gender: 'Not specified',
  origin: 'Not recorded',
  location: 'Not recorded',
  episodes: 'Not recorded',
}

// Styles

export const STATUS_INDICATOR_CLASSES: Record<string, string> = {
  Alive: 'bg-status-alive shadow-[0_0_8px] shadow-status-alive',
  Dead: 'bg-status-dead shadow-[0_0_8px] shadow-status-dead',
}
export const UNKNOWN_STATUS_INDICATOR_CLASS = 'bg-status-unknown'

export const PAGINATION_BUTTON_CLASS =
  'h-9 min-w-8 cursor-pointer rounded-lg px-1 text-sm transition focus-visible:outline-2 focus-visible:outline-portal disabled:cursor-not-allowed disabled:opacity-60 sm:min-w-9 sm:px-2'
export const PAGINATION_BUTTON_INACTIVE_CLASS = 'bg-surface enabled:hover:bg-surface-hover'
