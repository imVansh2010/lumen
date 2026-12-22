import Skyline from './city/Skyline'

/* The repair bay on the ground deck, where Bolt wakes up. */

const EDGE = '#24467F'
const LINE = '#1A3563'
const FACE = '#0C1B39'
const BLUE = '#9CC8FF'

function Lamp() {
  return (
    <div className="absolute left-1/2 top-0 -translate-x-1/2">
      <div
        className="absolute left-1/2 top-14 h-[70vh] w-[46rem] -translate-x-1/2"
        style={{
          background:
            'linear-gradient(to bottom, rgba(190,218,255,0.26), rgba(156,200,255,0.08) 55%, transparent 90%)',
          clipPath: 'polygon(46.5% 0, 53.5% 0, 100% 100%, 0 100%)',
        }}
      />
      <svg viewBox="0 0 120 64" className="relative block h-16 w-[7.5rem]">
        <path d="M60 0V26" stroke={EDGE} strokeWidth="3" />
        <path d="M50 26H70L74 36H46Z" fill={LINE} />
        <path d="M46 36H74L98 56H22Z" fill={FACE} stroke={EDGE} strokeWidth="2" />
        <ellipse cx="60" cy="57" rx="30" ry="5" fill="#F2F8FF" />
      </svg>
    </div>
  )
}

function ToolBoard() {
  return (
    <svg viewBox="0 135 190 153" className="wall-panel absolute left-[5%] top-[26%] w-[11.9rem]">
      <rect
        x="1"
        y="136"
        width="188"
        height="150"
        rx="6"
        fill="#0A1630"
        stroke={LINE}
        strokeWidth="2"
      />
      <g fill="none" stroke="#3E6CB3" strokeLinecap="round" strokeLinejoin="round">
        {/* wrench */}
        <path d="M34 184V262" strokeWidth="10" />
        <path d="M24 160V172Q24 182 34 182T44 172V160" strokeWidth="8" />
        {/* screwdriver */}
        <path d="M78 158V196" strokeWidth="13" stroke="#EF4444" />
        <path d="M78 198V262" strokeWidth="5" />
        {/* hammer */}
        <path d="M122 176V262" strokeWidth="8" />
        <path d="M104 166H140" strokeWidth="16" />
        {/* cable coil */}
        <circle cx="164" cy="212" r="15" strokeWidth="4" />
        <circle cx="164" cy="212" r="8" strokeWidth="3" />
        <path d="M164 227V262" strokeWidth="3" />
      </g>
    </svg>
  )
}

/** Shelf of spare parts under the window, including two older heads. */
function PartsShelf() {
  const head = (x: number, on: boolean) => (
    <g transform={`translate(${x} 0)`}>
      <path d="M24 12V4" stroke={EDGE} strokeWidth="3" />
      <rect y="12" width="48" height="38" rx="7" fill="#8FA6C6" stroke={EDGE} strokeWidth="2.5" />
      <rect x="7" y="19" width="34" height="24" rx="4" fill="#050B1A" />
      {on && <path d="M15 30V33M33 30V33" stroke={BLUE} strokeWidth="4" strokeLinecap="round" />}
    </g>
  )
  return (
    <svg viewBox="0 0 230 130" className="wall-panel absolute right-[6%] top-[47%] w-[14.4rem]">
      {head(14, false)}
      {head(78, true)}
      <rect
        x="146"
        y="18"
        width="62"
        height="32"
        rx="3"
        fill={LINE}
        stroke={EDGE}
        strokeWidth="2"
      />
      <path d="M146 29H208M170 18V29M184 18V29" stroke={EDGE} strokeWidth="2" />
      <rect y="50" width="230" height="8" rx="2" fill={EDGE} />
      <path d="M22 58V74L38 58M208 58V74L192 58" stroke={EDGE} strokeWidth="4" fill="none" />
    </svg>
  )
}

export function RepairBay({ levels }: { levels: number[] }) {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B1836] via-[#0A1530] to-navy-950" />
      {/* wall plates */}
      <div
        className="absolute inset-x-0 top-0 h-[72%] opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(90deg, #162D57 2px, transparent 2px), linear-gradient(#162D57 2px, transparent 2px)',
          backgroundSize: '15rem 15rem',
          backgroundPosition: '50% 4rem',
        }}
      />
      {/* pipes along the ceiling */}
      <div className="absolute inset-x-0 top-5 h-3 bg-gradient-to-b from-[#24467F] to-[#0C1B39]" />
      <div className="absolute inset-x-0 top-10 h-1.5 bg-gradient-to-b from-[#1A3563] to-[#0C1B39]" />
      {/* floor, with a safety stripe where it meets the wall */}
      <div className="absolute inset-x-0 bottom-0 h-[28%] bg-gradient-to-b from-[#12264C] to-navy-950" />
      <div
        className="absolute inset-x-0 bottom-[28%] h-2 opacity-40"
        style={{
          background: 'repeating-linear-gradient(115deg, #9CC8FF 0 14px, #0C1B39 14px 28px)',
        }}
      />

      <ToolBoard />
      <PartsShelf />

      {/* The real city, as dark or as lit as the player has made it. */}
      <div className="room-window">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B1A38] to-[#24508F]" />
        <div className="absolute inset-x-0 bottom-0">
          <Skyline levels={levels} viewBox="500 95 390 390" />
        </div>
      </div>

      <Lamp />
    </div>
  )
}

/** The bench the cast stands on. Its top edge is where their feet go. */
export function Workbench() {
  return (
    <div
      className="pointer-events-none absolute left-1/2 top-[calc(100%_-_0.875rem)] w-[min(92vw,42rem)] -translate-x-1/2"
      aria-hidden
    >
      <svg viewBox="0 0 672 300" className="block w-full overflow-visible">
        <g className="hidden sm:block">
          {/* a vise and an oil can, out at the ends */}
          <path
            d="M22 0V-12H40V-26H26V-34H58V-26H50V-12H64V0Z"
            fill={LINE}
            stroke={EDGE}
            strokeWidth="2"
          />
          <path
            d="M608 0V-24Q620 -34 632 -24V0ZM620 -30L646 -44"
            fill="#B91C1C"
            stroke="#EF4444"
            strokeWidth="2"
          />
        </g>
        <path d="M24 16H648V300H24Z" fill="#0A1630" />
        {/* drawers */}
        {[28, 88, 148, 208].map((y) => (
          <g key={y}>
            <rect
              x="40"
              y={y}
              width="168"
              height="52"
              rx="4"
              fill="#14305C"
              stroke={EDGE}
              strokeWidth="2"
            />
            <path
              d={`M104 ${y + 26}H144`}
              stroke={BLUE}
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.7"
            />
          </g>
        ))}
        {/* open shelf with crates */}
        <rect
          x="224"
          y="28"
          width="224"
          height="240"
          rx="4"
          fill="#060E20"
          stroke={LINE}
          strokeWidth="2"
        />
        <path d="M224 140H448" stroke={EDGE} strokeWidth="5" />
        <path
          d="M242 84H322V137H242ZM336 104H430V137H336Z"
          fill={LINE}
          stroke={EDGE}
          strokeWidth="2"
        />
        <path d="M242 101H322M336 116H430" stroke={EDGE} strokeWidth="2" />
        {/* power cabinet */}
        <rect
          x="464"
          y="28"
          width="168"
          height="240"
          rx="4"
          fill="#14305C"
          stroke={EDGE}
          strokeWidth="2"
        />
        <path d="M552 56L530 98H546L538 132L570 86H553L562 56Z" fill="#EF4444" />
        <path d="M484 160H612M484 174H612M484 188H612" stroke="#0A1630" strokeWidth="5" />
        {/* top */}
        <rect width="672" height="20" rx="4" fill="#3E6CB3" />
        <rect width="672" height="6" rx="3" fill="#7FA9E4" />
      </svg>
    </div>
  )
}
