interface Props {
  text: string
  /** Seconds before the first letter lights. */
  delay?: number
  /** Seconds between letters. */
  step?: number
  /** Seconds one letter takes to flicker on. */
  duration?: number
  /** Index of a letter with a loose tube: it dips again every so often. */
  loose?: number
}

/**
 * Text that switches on like a neon sign, one letter after another. Words stay
 * whole when a heading wraps. Screen readers would spell out the loose letters,
 * so the letters are hidden from them: put `aria-label` on the element around
 * this one.
 */
export default function NeonText({
  text,
  delay = 0,
  step = 0.045,
  duration = 0.8,
  loose = -1,
}: Props) {
  const words = text.split(' ')
  return (
    <span aria-hidden>
      {words.map((word, w) => {
        const start = words.slice(0, w).reduce((n, prev) => n + prev.length + 1, 0)
        return (
          <span key={w}>
            {w > 0 && ' '}
            <span className="inline-block whitespace-nowrap">
              {word.split('').map((ch, i) => {
                const at = start + i
                const on = `letter-on ${duration}s ease-out ${(delay + at * step).toFixed(3)}s backwards`
                return (
                  <span
                    key={i}
                    className="inline-block"
                    style={{
                      animation: at === loose ? `${on}, neon-buzz 9s linear 5s infinite` : on,
                    }}
                  >
                    {ch}
                  </span>
                )
              })}
            </span>
          </span>
        )
      })}
    </span>
  )
}
