import { NO_RESULTS_MESSAGE } from '../constants.ts'

export function NoResults() {
  return (
    <p
      role="status"
      className="mx-auto w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-xl font-semibold"
    >
      {NO_RESULTS_MESSAGE}
    </p>
  )
}
