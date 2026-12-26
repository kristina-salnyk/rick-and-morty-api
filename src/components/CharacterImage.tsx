import { useEffect, useRef, useState } from 'react'
import {
  IMAGE_MAX_RETRIES,
  IMAGE_PRELOAD_MARGIN,
  IMAGE_RETRY_DELAY_MS,
  IMAGE_SIZE_PX,
} from '../constants.ts'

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
      { rootMargin: IMAGE_PRELOAD_MARGIN },
    )
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (status !== 'failed' || retries >= IMAGE_MAX_RETRIES) return
    const timer = setTimeout(() => {
      setRetries(retries + 1)
      setStatus('pending')
    }, IMAGE_RETRY_DELAY_MS)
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
          width={IMAGE_SIZE_PX}
          height={IMAGE_SIZE_PX}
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
      className="absolute inset-0 size-full text-ink-muted"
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
