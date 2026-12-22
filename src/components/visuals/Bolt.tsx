import type { Mood } from '../../story/types'

interface Props {
  mood?: Mood
  /** CSS length. Use rem so Bolt follows the global scale. */
  size: string
  waving?: boolean
}

const SHELL = '#E8EEF6'
const SHADE = '#B9CAE2'
const JOINT = '#5D7BA8'
const EDGE = '#24467F'
const SCREEN = '#050B1A'

/** Bolt's face is drawn in light on a dark screen, one set of strokes per mood. */
function LedFace({ mood }: { mood: Mood }) {
  const happy = mood === 'happy' || mood === 'proud'
  const worried = mood === 'worried' || mood === 'glitch'
  const color = worried ? '#FFC9C9' : '#9CC8FF'
  const mouth = happy
    ? 'M86 74 q14 16 28 0'
    : worried
      ? 'M84 78 q10 -8 20 0 q10 8 20 0'
      : 'M94 76 h12'

  return (
    <g
      stroke={color}
      strokeWidth="5"
      fill="none"
      strokeLinecap="round"
      style={{ filter: `drop-shadow(0 0 6px ${color})` }}
    >
      {happy ? (
        <path d="M76 58 q8 -12 16 0 M108 58 q8 -12 16 0" />
      ) : (
        <g className="bolt-eyes">
          <circle cx="84" cy="56" r={worried ? 4 : 7} />
          <circle cx="116" cy="56" r={worried ? 4 : 7} />
        </g>
      )}
      <path d={mouth} />
    </g>
  )
}

export default function Bolt({ mood = 'happy', size, waving = false }: Props) {
  return (
    <div style={{ width: size, height: `calc(${size} * 1.2)` }} aria-hidden>
      <svg
        viewBox="0 0 200 240"
        className="h-full w-full overflow-visible"
        style={{ animation: 'bolt-bob 3.4s ease-in-out infinite', transformOrigin: '50% 90%' }}
        stroke={EDGE}
        strokeWidth="4"
      >
        {/* antenna, ears and neck, tucked behind the head */}
        <path d="M100 22V8" />
        <circle
          cx="100"
          cy="4"
          r="7"
          fill="#EF4444"
          stroke="none"
          style={{ animation: 'twinkle 1.6s ease-in-out infinite' }}
        />
        <rect x="38" y="46" width="16" height="30" rx="6" fill={JOINT} />
        <rect x="146" y="46" width="16" height="30" rx="6" fill={JOINT} />
        <rect x="86" y="98" width="28" height="18" fill={JOINT} />

        {/* legs and boots */}
        <rect x="70" y="192" width="16" height="26" fill={JOINT} />
        <rect x="114" y="192" width="16" height="26" fill={JOINT} />
        <path d="M60 230V222Q60 212 72 212H84Q92 212 92 222V230Z" fill={SHELL} />
        <path d="M108 230V222Q108 212 116 212H128Q140 212 140 222V230Z" fill={SHELL} />

        {/* left arm */}
        <rect x="32" y="124" width="18" height="52" rx="9" fill={SHELL} />
        <circle cx="41" cy="182" r="10" fill={JOINT} />
        <circle cx="45" cy="126" r="11" fill={JOINT} />

        {/* right arm, raised from the shoulder when he waves */}
        <g
          style={{
            transformOrigin: '157px 126px',
            animation: waving ? 'bolt-wave 1.3s ease-in-out infinite' : undefined,
          }}
        >
          <rect x="150" y="124" width="18" height="52" rx="9" fill={SHELL} />
          <circle cx="159" cy="182" r="10" fill={JOINT} />
        </g>
        <circle cx="155" cy="126" r="11" fill={JOINT} />

        {/* head */}
        <rect x="48" y="20" width="104" height="82" rx="16" fill={SHELL} />
        <path d="M138 22Q150 24 150 38V84Q150 98 138 100Z" fill={SHADE} stroke="none" />
        <rect x="60" y="32" width="80" height="58" rx="11" fill={SCREEN} strokeWidth="3" />
        <path d="M68 40H92" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.18" />
        <LedFace mood={mood} />

        {/* body */}
        <rect x="54" y="112" width="92" height="86" rx="14" fill={SHELL} />
        <path d="M132 114Q144 116 144 128V182Q144 194 132 196Z" fill={SHADE} stroke="none" />
        <circle cx="100" cy="150" r="27" fill={SCREEN} strokeWidth="3" />
        <path
          d="M104 130l-16 23h11l-5 18 18-25h-11z"
          fill="#EF4444"
          stroke="none"
          style={{ filter: 'drop-shadow(0 0 6px rgba(239,68,68,0.6))' }}
        />
        <path d="M66 184H84M66 190H78" stroke={SHADE} />
      </svg>
    </div>
  )
}
