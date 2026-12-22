import { describeGem } from '../../game/gems'
import type { Gem, GemColor } from '../../game/tasks'

/** Center and size of each four-pointed sparkle. */
const SPARKLES = [
  [47, 12, 9],
  [11, 46, 7],
  [52, 44, 5],
]

const FILL: Record<GemColor, [string, string]> = {
  blue: ['#60A5FA', '#1D4ED8'],
  green: ['#4ADE80', '#15803D'],
  purple: ['#C084FC', '#7E22CE'],
  red: ['#F87171', '#B91C1C'],
}

export default function GemIcon({
  gem,
  sparkly = false,
  className = 'h-14 w-14',
}: {
  gem: Gem
  sparkly?: boolean
  className?: string
}) {
  const [light, dark] = FILL[gem.color]
  const r = gem.size === 'big' ? 22 : 13
  const id = `g-${gem.color}`
  let shape
  if (gem.shape === 'round') {
    shape = <circle cx="30" cy="30" r={r} fill={`url(#${id})`} stroke={dark} strokeWidth="2" />
  } else if (gem.shape === 'square') {
    shape = (
      <rect
        x={30 - r}
        y={30 - r}
        width={r * 2}
        height={r * 2}
        rx="3"
        fill={`url(#${id})`}
        stroke={dark}
        strokeWidth="2"
      />
    )
  } else {
    shape = (
      <polygon
        points={`30,${30 - r * 1.15} ${30 + r},30 30,${30 + r * 1.15} ${30 - r},30`}
        fill={`url(#${id})`}
        stroke={dark}
        strokeWidth="2"
      />
    )
  }
  return (
    <svg viewBox="0 0 60 60" className={className} aria-label={describeGem(gem)} role="img">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      {shape}
      <circle
        cx={30 - r * 0.35}
        cy={30 - r * 0.4}
        r={Math.max(2, r * 0.18)}
        fill="white"
        opacity="0.7"
      />
      {sparkly &&
        SPARKLES.map(([x, y, s]) => (
          <path
            key={x}
            d={`M${x} ${y - s}L${x + s * 0.25} ${y - s * 0.25}L${x + s} ${y}L${x + s * 0.25} ${y + s * 0.25}L${x} ${y + s}L${x - s * 0.25} ${y + s * 0.25}L${x - s} ${y}L${x - s * 0.25} ${y - s * 0.25}Z`}
            fill="white"
          />
        ))}
    </svg>
  )
}
