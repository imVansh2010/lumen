/* The way to Tech of Tomorrow, who the game is made for. On every screen, in the top left corner. */

export const TOT_URL = 'https://techoftomorrow.net'

interface Props {
  /** Shows their name next to the logo, where there is room for it. */
  named?: boolean
  className?: string
}

/** Opens in a new tab, so nobody loses the round they are in. */
export default function TotLink({ named = false, className = '' }: Props) {
  return (
    <a
      href={TOT_URL}
      target="_blank"
      rel="noopener"
      aria-label="Tech of Tomorrow website (opens in a new tab)"
      title="Visit Tech of Tomorrow"
      className={`inline-flex h-9 items-center overflow-hidden rounded-xl border-2 border-white/20 bg-navy-900 font-display font-semibold text-white/80 transition-colors hover:border-white/50 hover:text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-glow/40 ${className}`}
    >
      <img
        src="/images/tech-of-tomorrow.jpg"
        alt=""
        className="aspect-square h-full"
        draggable={false}
      />
      {named && (
        <span className="hidden whitespace-nowrap px-3 text-sm sm:inline">Tech of Tomorrow</span>
      )}
    </a>
  )
}
