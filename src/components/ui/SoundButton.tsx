import { forwardRef } from 'react'
import { IconSound } from './icons'

/** The shape of the small buttons in the top right corner. */
export const CORNER_BUTTON =
  'inline-flex h-9 items-center justify-center rounded-xl border-2 font-display font-semibold transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-glow/40'
export const CORNER_QUIET =
  'border-white/20 bg-navy-900 text-white/80 hover:border-white/50 hover:text-white'

interface Props {
  sound: boolean
  onToggle: () => void
  className?: string
}

/** Turns all sound off and on. It is in the top right corner of every screen. */
const SoundButton = forwardRef<HTMLButtonElement, Props>(function SoundButton(
  { sound, onToggle, className = '' },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      // Leaves the focus where it was, so Enter still works on the round afterwards.
      onMouseDown={(e) => e.preventDefault()}
      // A press anywhere else skips the greeting, the story or a light-up.
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') e.stopPropagation()
      }}
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      aria-pressed={sound}
      aria-label={sound ? 'Turn sound off' : 'Turn sound on'}
      title={sound ? 'Sound: on' : 'Sound: off'}
      className={`${CORNER_BUTTON} w-9 ${sound ? 'border-white bg-white text-navy-950' : CORNER_QUIET} ${className}`}
    >
      <IconSound muted={!sound} className="h-5 w-5" />
    </button>
  )
})

export default SoundButton
