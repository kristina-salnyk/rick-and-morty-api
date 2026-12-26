import { useEffect, useRef, useState } from 'react'

const PRELOAD_MARGIN = '100px'
const MAX_RETRIES = 2
// The API blocks a client for about 10 seconds after too many requests.
const RETRY_DELAY_MS = 10_000

type Props = {
  src?: string | null
  name: string
}

export function CharacterImage({ src, name }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [status, setStatus] = useState<'pending' | 'loaded' | 'failed'>('pending')
  const [retries, setRetries] = useState(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        setIsVisible(true)
        observer.disconnect()
      },
      { rootMargin: PRELOAD_MARGIN },
    )
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (status !== 'failed' || retries >= MAX_RETRIES) return
    const timer = setTimeout(() => {
      setRetries(retries + 1)
      setStatus('pending')
    }, RETRY_DELAY_MS)
    return () => clearTimeout(timer)
  }, [status, retries])

  // The placeholder stays in place while a retry is running.
  const showPlaceholder = !src || status === 'failed' || (retries > 0 && status !== 'loaded')

  return (
    <div ref={containerRef} className="relative aspect-square overflow-hidden bg-nebula">
      {showPlaceholder && <Placeholder name={name} />}
      {src && status !== 'failed' && (
        <img
          key={retries}
          src={isVisible ? src : undefined}
          alt={name}
          aria-hidden={showPlaceholder || undefined}
          width={300}
          height={300}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('failed')}
          className={`absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105 ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  )
}

function Placeholder({ name }: { name: string }) {
  return (
    <svg
      role="img"
      aria-label={name}
      viewBox="0 0 300 300"
      className="absolute inset-0 size-full text-slate-500"
      fill="none"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
    >
      <circle cx="150" cy="135" r="62" />
      <ellipse cx="150" cy="150" rx="112" ry="26" transform="rotate(-18 150 150)" />
      <text
        x="150"
        y="262"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        className="text-xl font-medium"
      >
        No image
      </text>
    </svg>
  )
}
