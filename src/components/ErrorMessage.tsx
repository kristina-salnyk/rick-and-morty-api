import type { ErrorKind } from '../api.ts'

const MESSAGES: Record<ErrorKind, { title: string; text: string }> = {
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

type Props = {
  kind: ErrorKind
  onRetry: () => void
  onGoToFirstPage: () => void
}

export function ErrorMessage({ kind, onRetry, onGoToFirstPage }: Props) {
  const { title, text } = MESSAGES[kind]
  const isNotFound = kind === 'notFound'

  return (
    <div
      role="alert"
      className="mx-auto w-full max-w-md rounded-2xl border border-red-400/30 bg-red-500/10 p-8 text-center"
    >
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-slate-300">{text}</p>
      <button
        type="button"
        onClick={isNotFound ? onGoToFirstPage : onRetry}
        className="mt-6 cursor-pointer rounded-full bg-portal px-6 py-2 font-semibold text-space transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-portal"
      >
        {isNotFound ? 'Take me home' : 'Try again'}
      </button>
    </div>
  )
}
