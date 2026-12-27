import { STATUS_INDICATOR_CLASSES, UNKNOWN_STATUS_INDICATOR_CLASS } from '../constants.ts'

export function CharacterStatus({ status }: { status: string }) {
  return (
    <span className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className={`size-2.5 shrink-0 rounded-full ${STATUS_INDICATOR_CLASSES[status] ?? UNKNOWN_STATUS_INDICATOR_CLASS}`}
      />
      <span>{status}</span>
    </span>
  )
}
