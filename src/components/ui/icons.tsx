import type { SVGProps } from 'react'
import type { StationIcon } from '../../story/districts'

type P = SVGProps<SVGSVGElement>

/* A crisp, technical line-icon set. Strokes are kept thin and precise so the
   icons read as interface glyphs rather than illustrated pictures. Every
   export name, prop and the 24×24 viewBox are part of the public surface and
   must not change. */

export const IconArrow = ({ dir = 'right', ...p }: P & { dir?: 'left' | 'right' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden
    {...p}
    style={dir === 'left' ? { transform: 'scaleX(-1)' } : undefined}
  >
    <path
      d="M5 12h13m-5.5-5.5L18 12l-5.5 5.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

/** Google's G in one color. */
export const IconGoogle = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
  </svg>
)

export const IconClock = (p: P) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <circle cx="12" cy="13" r="8" stroke="currentColor" strokeWidth="2" />
    <path d="M12 9v4l2.5 2M9.5 2h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

export const IconChevron = (p: P) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <path
      d="M8 5l8 7-8 7"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const IconCheck = (p: P) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <path
      d="m5 12.5 4.5 4.5L19 7.5"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const IconSettings = (p: P) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <path
      d="M4 7h9m6 0h1M4 17h1m6 0h9"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="16" cy="7" r="2.75" stroke="currentColor" strokeWidth="2" />
    <circle cx="8" cy="17" r="2.75" stroke="currentColor" strokeWidth="2" />
  </svg>
)

export const IconLock = (p: P) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <rect x="5" y="10.5" width="14" height="9.5" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="15.3" r="1.4" fill="currentColor" />
  </svg>
)

export const IconEye = ({ crossed = false, ...p }: P & { crossed?: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <path
      d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="2.8" stroke="currentColor" strokeWidth="1.8" />
    <path
      d="M4.5 4.5l15 15"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      className={`transition-opacity duration-300 ease-in-out ${crossed ? '' : 'opacity-0'}`}
    />
  </svg>
)

export const IconSound = ({ muted = false, ...p }: P & { muted?: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <path
      d="M4 9.5v5h3.2L12 19V5L7.2 9.5H4Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    {muted ? (
      <path
        d="m15.5 9.5 5 5m0-5-5 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    ) : (
      <path
        d="M15.5 9.2a4 4 0 0 1 0 5.6M18 7a7 7 0 0 1 0 10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    )}
  </svg>
)

export const IconReplay = (p: P) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <path
      d="M19 12a7 7 0 1 1-2.1-5M19 4v4h-4"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const IconSkip = (p: P) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <path
      d="M6 5.5v13l9-6.5-9-6.5Z"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
    <path d="M18 5v14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

export const IconCross = (p: P) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
)

export const IconStar = ({ filled = false, ...p }: P & { filled?: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden {...p}>
    <path
      d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9 2.9-6Z"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
)

export const IconStations = (p: P) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" stroke="currentColor" strokeWidth="1.8" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" stroke="currentColor" strokeWidth="1.8" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" stroke="currentColor" strokeWidth="1.8" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="1.6" stroke="currentColor" strokeWidth="1.8" />
  </svg>
)

export function IconStation({ kind, ...p }: P & { kind: StationIcon }) {
  const common = {
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
      {kind === 'sort' && (
        <>
          <path d="M4 7h16M4 12h16M4 17h10" {...common} />
          <circle cx="17.5" cy="17" r="2.6" {...common} />
        </>
      )}
      {kind === 'pattern' && (
        <>
          <path d="m3 16 5-5 4 3 5-7 4 4" {...common} />
          <circle cx="8" cy="11" r="1.6" fill="currentColor" stroke="none" />
          <circle cx="12" cy="14" r="1.6" fill="currentColor" stroke="none" />
          <circle cx="17" cy="7" r="1.6" fill="currentColor" stroke="none" />
          <circle cx="21" cy="11" r="1.6" fill="currentColor" stroke="none" />
        </>
      )}
      {kind === 'truth' && (
        <>
          <circle cx="12" cy="12" r="7.5" {...common} />
          <path d="m8.6 12.2 2.3 2.3 4.5-5" {...common} />
        </>
      )}
      {kind === 'order' && (
        <>
          <path d="M4 6h9M4 12h12M4 18h7" {...common} />
          <path d="m16 15 3 3 3-6" {...common} />
        </>
      )}
      {kind === 'vault' && (
        <>
          <rect x="4" y="4.5" width="16" height="15" rx="2.5" {...common} />
          <circle cx="12" cy="12" r="3.4" {...common} />
          <path d="M12 8.6V12l2.4 1.6" {...common} />
        </>
      )}
      {kind === 'relay' && (
        <>
          <path d="M12 21V9" {...common} />
          <path d="M8 21h8" {...common} />
          <path d="M7.5 9.5a6.5 6.5 0 0 1 9 0" {...common} />
          <path d="M5 7a10 10 0 0 1 14 0" {...common} />
          <circle cx="12" cy="4.5" r="1.5" fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  )
}
