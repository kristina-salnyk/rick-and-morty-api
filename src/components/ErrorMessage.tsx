import type { ErrorKind } from '../api.ts'
import { ERROR_MESSAGES } from '../constants.ts'

type Props = {
  kind: ErrorKind
  onRetry: () => void
  onGoToFirstPage: () => void
}

export function ErrorMessage({ kind, onRetry, onGoToFirstPage }: Props) {
  const { title, text } = ERROR_MESSAGES[kind]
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
