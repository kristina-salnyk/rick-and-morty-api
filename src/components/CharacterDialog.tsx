import { useId, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'
import type { Character } from '../api.ts'
import { getCharacterTexts } from '../characterTexts.ts'
import { CLOSE_DIALOG_LABEL } from '../constants.ts'
import { CharacterImage } from './CharacterImage.tsx'
import { CharacterStatus } from './CharacterStatus.tsx'

type Props = {
  character: Character
  /** Id of the element that gets focus after the dialog closes. */
  returnFocusId: string
  onClose: () => void
}

export function CharacterDialog({ character, returnFocusId, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const isPressedOutside = useRef(false)
  const titleId = useId()
  const { name, status, species, type, gender, origin, location, episodes } =
    getCharacterTexts(character)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const root = document.documentElement
    // Keeps the page from shifting when its scrollbar disappears.
    if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = 'stable'
    root.style.overflow = 'hidden'
    dialog.showModal()
    // By default the browser would focus the scrollable panel.
    closeButtonRef.current?.focus()

    return () => {
      dialog.close()
      root.style.overflow = ''
      root.style.scrollbarGutter = ''
      // The browser can't do it after a page reload, or in Safari after a mouse click.
      document.getElementById(returnFocusId)?.focus({ preventScroll: true })
    }
  }, [returnFocusId])

  // The close button is the only control here, so focus never has to go anywhere else.
  const keepFocusInside = (event: KeyboardEvent) => {
    if (event.key !== 'Tab') return
    event.preventDefault()
    closeButtonRef.current?.focus()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onKeyDown={keepFocusInside}
      onPointerDown={(event) => {
        isPressedOutside.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        // Selecting text can start inside and end outside; that must not close the dialog.
        if (event.target === event.currentTarget && isPressedOutside.current) {
          event.currentTarget.close()
        }
      }}
      onClose={(event) => {
        // The event comes late: in development React may have opened the dialog again.
        if (!event.currentTarget.open) onClose()
      }}
      className="m-auto max-h-none w-[calc(100%-1rem)] max-w-md bg-transparent text-ink backdrop:bg-black/60 backdrop:backdrop-blur-sm sm:max-w-3xl"
    >
      {/* tabIndex keeps focus in the dialog after a click on its text. */}
      <div
        tabIndex={-1}
        className="max-h-[calc(100dvh-1rem)] overflow-y-auto overscroll-contain rounded-2xl border border-line-strong bg-space outline-none"
      >
        <button
          ref={closeButtonRef}
          type="button"
          aria-label={CLOSE_DIALOG_LABEL}
          onClick={() => dialogRef.current?.close()}
          className="sticky top-3 z-10 mr-3 -mb-10 ml-auto flex size-10 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-nebula transition hover:text-portal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-portal"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <div className="sm:grid sm:grid-cols-[minmax(0,340px)_minmax(0,1fr)] sm:items-start">
          <CharacterImage src={character.image} name={name} />
          <div className="p-5 wrap-anywhere">
            <h2 id={titleId} className="text-2xl leading-tight font-semibold sm:pr-12">
              {name}
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <Field label="Status">
                <CharacterStatus status={status} />
              </Field>
              <Field label="Species">{species}</Field>
              <Field label="Type">{type}</Field>
              <Field label="Gender">{gender}</Field>
              <Field label="Origin">{origin}</Field>
              <Field label="Location">{location}</Field>
              <Field label="Episodes">{episodes}</Field>
            </dl>
          </div>
        </div>
      </div>
    </dialog>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  )
}
