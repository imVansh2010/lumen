import { STRIP_W, VIEW_H } from './cityPlan'

/* One landmark per district, so a player can point at the skyline and say which
   district is which. Each is drawn around its own origin: x = 0 is its middle,
   y = 0 the ground, and up is negative. The bodies are always there; the lights
   are a separate layer that fades with the district's power. */

const EDGE = '#2E568F'
const DEEP = '#0B1A38'
const BLUE = '#7FA9DC'
const WHITE = '#CFE0F7'
const RED = '#EF4444'

interface Art {
  body: (fill: string) => JSX.Element
  lights: JSX.Element
}

/* The Sorting Yard: a loading crane over a sawtooth warehouse. */
const sortingYard: Art = {
  body: (fill) => (
    <>
      <path
        d="M-60 0V-196L-34 -222V-196L-8 -222V-196L18 -222V-196L44 -222V-196H60V0Z"
        fill={fill}
        stroke={EDGE}
        strokeWidth={1.5}
      />
      <rect x={-22} y={-372} width={14} height={176} fill={DEEP} stroke={EDGE} strokeWidth={1.5} />
      <path
        d="M-22 -200L-8 -222L-22 -244L-8 -266L-22 -288L-8 -310L-22 -332L-8 -354"
        fill="none"
        stroke={EDGE}
      />
      {/* boom, counterweight and stays */}
      <path d="M-56 -348H62V-341H-56Z" fill={DEEP} stroke={EDGE} strokeWidth={1.5} />
      <path d="M-15 -384L-50 -348M-15 -384L56 -348" stroke={EDGE} strokeWidth={1.2} />
      <rect x={-60} y={-344} width={18} height={18} fill={DEEP} stroke={EDGE} strokeWidth={1.5} />
      <rect x={-26} y={-341} width={22} height={18} rx={2} fill={fill} stroke={EDGE} />
      <g>
        <path d="M44 -341V-292M44 -292L32 -280M44 -292L56 -280" stroke={EDGE} strokeWidth={1.2} />
        <rect x={31} y={-280} width={26} height={20} rx={2} fill="#24467F" stroke={BLUE} />
      </g>
    </>
  ),
  lights: (
    <>
      <rect x={-22} y={-337} width={14} height={8} rx={1} fill={WHITE} />
      <path d="M-50 -178H-30V-168H-50ZM-20 -178H0V-168H-20ZM10 -178H30V-168H10Z" fill={BLUE} />
      <path
        d="M-34 -218V-198M-8 -218V-198M18 -218V-198M44 -218V-198"
        stroke={WHITE}
        strokeWidth={2}
      />
    </>
  ),
}

/* Pattern Plaza: a faceted tower covered in a repeating triangle pattern. */
const FACET_ROWS = [0, 1, 2, 3, 4, 5, 6]
const patternPlaza: Art = {
  body: (fill) => (
    <>
      <path d="M-44 0V-330L-24 -376H24L44 -330V0Z" fill={fill} stroke={EDGE} strokeWidth={1.8} />
      {FACET_ROWS.map((r) => {
        const y = -330 + r * 44
        return (
          <path
            key={r}
            d={`M-44 ${y}H44M-44 ${y}L0 ${y + 44}L44 ${y}`}
            fill="none"
            stroke={EDGE}
            strokeWidth={1.2}
          />
        )
      })}
      <path
        d="M-24 -376L0 -330L24 -376M-44 -330L-24 -376"
        fill="none"
        stroke={EDGE}
        strokeWidth={1.2}
      />
    </>
  ),
  lights: (
    <>
      <path d="M-20 -374L0 -335L20 -374Z" fill={WHITE} opacity={0.45} />
      {FACET_ROWS.map((r) => {
        const y = -330 + r * 44
        return (
          <g key={r}>
            <path d={`M-36 ${y + 4}H36L0 ${y + 39}Z`} fill={BLUE} opacity={r % 2 ? 0.15 : 0.4} />
          </g>
        )
      })}
    </>
  ),
}

/* Signal Square: a listening tower with a dish on top. */
const signalSquare: Art = {
  body: (fill) => (
    <>
      <path d="M-40 0L-22 -278H22L40 0Z" fill={fill} stroke={EDGE} strokeWidth={1.8} />
      <rect
        x={-42}
        y={-292}
        width={84}
        height={16}
        rx={7}
        fill={DEEP}
        stroke={EDGE}
        strokeWidth={1.8}
      />
      <path d="M-6 -292L-2 -322H6L10 -292Z" fill={DEEP} stroke={EDGE} strokeWidth={1.5} />
      {/* the dish, tipped towards the sky */}
      <g transform="translate(2 -334) rotate(-32)">
        <path d="M-44 -8A46 46 0 0 0 44 -8Z" fill={fill} stroke={EDGE} strokeWidth={2} />
        <ellipse cx={0} cy={-8} rx={44} ry={9} fill="#1A3563" stroke={BLUE} strokeWidth={1.4} />
        <path d="M-16 -8L0 -34L16 -8" fill="none" stroke={EDGE} strokeWidth={1.6} />
      </g>
    </>
  ),
  lights: (
    <>
      <path d="M-34 -286H34" stroke={WHITE} strokeWidth={3} strokeDasharray="7 5" />
      <circle cx={0} cy={-236} r={13} fill="none" stroke={BLUE} strokeWidth={2.5} />
      <circle cx={0} cy={-236} r={6} fill={WHITE} />
      <path d="M-12 -204H12M-14 -190H14M-15 -176H15M-16 -162H16" stroke={BLUE} strokeWidth={3} />
    </>
  ),
}

/* Word Workshop: a stack of books with lit lines of text, and a pen nib on top. */
const BOOKS = [
  { x: -50, w: 100, lines: [62, 40] },
  { x: -42, w: 94, lines: [48, 58] },
  { x: -54, w: 98, lines: [56, 30] },
  { x: -44, w: 88, lines: [34, 52] },
  { x: -50, w: 96, lines: [60, 44] },
  { x: -40, w: 84, lines: [50, 28] },
  { x: -46, w: 92, lines: [40, 56] },
]
const wordWorkshop: Art = {
  body: (fill) => (
    <>
      <path d="M0 -384L16 -344L10 -322H-10L-16 -344Z" fill={fill} stroke={EDGE} strokeWidth={1.8} />
      <path d="M0 -384V-350" stroke={EDGE} strokeWidth={1.5} />
      <circle cx={0} cy={-346} r={3.5} fill={DEEP} stroke={EDGE} />
      {BOOKS.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${-322 + i * 46})`}>
          <rect width={b.w} height={43} rx={4} fill={fill} stroke={EDGE} strokeWidth={1.8} />
          <path d={`M12 1V42`} stroke={EDGE} strokeWidth={1.5} />
        </g>
      ))}
    </>
  ),
  lights: (
    <>
      <path d="M0 -384L5 -371H-5Z" fill={WHITE} />
      {BOOKS.map((b, i) => (
        <g key={i} transform={`translate(${b.x + 20} ${-322 + i * 46})`} strokeLinecap="round">
          <path d={`M2 15H${b.lines[0]}`} stroke={i % 3 === 1 ? WHITE : BLUE} strokeWidth={5} />
          <path d={`M2 29H${b.lines[1]}`} stroke={BLUE} strokeWidth={5} opacity={0.6} />
        </g>
      ))}
    </>
  ),
}

/* Vault Gate: a round vault door set between two guard towers. */
const vaultGate: Art = {
  body: (fill) => (
    <>
      <path d="M-46 0V-306H46V0Z" fill={fill} stroke={EDGE} strokeWidth={1.5} />
      {[-66, 42].map((x) => (
        <path
          key={x}
          d={`M${x} 0V-336H${x + 5}V-346H${x + 10}V-336H${x + 14}V-346H${x + 19}V-336H${x + 24}V0Z`}
          fill={DEEP}
          stroke={EDGE}
          strokeWidth={1.8}
        />
      ))}
      <circle cx={0} cy={-246} r={50} fill={DEEP} stroke={EDGE} strokeWidth={4} />
      <circle cx={0} cy={-246} r={39} fill={fill} stroke={EDGE} strokeWidth={1.5} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        return (
          <circle
            key={i}
            cx={(Math.cos(a) * 44.5).toFixed(1)}
            cy={(-246 + Math.sin(a) * 44.5).toFixed(1)}
            r={2.2}
            fill={EDGE}
          />
        )
      })}
    </>
  ),
  lights: (
    <>
      <circle cx={0} cy={-246} r={50} fill="none" stroke={BLUE} strokeWidth={2.5} />
      <g>
        <path
          d="M0 -274V-218M-24.2 -260L24.2 -232M-24.2 -232L24.2 -260"
          stroke={BLUE}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <circle cx={0} cy={-246} r={10} fill={WHITE} />
      </g>
      <path
        d="M-54 -318V-296M-54 -280V-258M-54 -242V-220M54 -318V-296M54 -280V-258M54 -242V-220"
        stroke={WHITE}
        strokeWidth={4}
      />
    </>
  ),
}

/* The Relay Tower: the tallest thing in Lumen, sending Echo's voice out. */
const relayTower: Art = {
  body: (fill) => (
    <>
      <path
        d="M-48 0C-30 -130 -12 -230 -6 -372H6C12 -230 30 -130 48 0H30C18 -90 10 -150 0 -150S-18 -90 -30 0Z"
        fill={fill}
        stroke={EDGE}
        strokeWidth={1.8}
      />
      <path
        d="M-18 -190L14 -222L-11 -254L10 -286L-7 -318L7 -350M18 -190L-14 -222L11 -254L-10 -286L7 -318L-7 -350"
        fill="none"
        stroke={EDGE}
        strokeWidth={1.3}
      />
      <path d="M0 -372V-424" stroke={EDGE} strokeWidth={3} />
      <rect
        x={-34}
        y={-216}
        width={68}
        height={17}
        rx={8}
        fill={DEEP}
        stroke={EDGE}
        strokeWidth={1.8}
      />
      <rect
        x={-24}
        y={-330}
        width={48}
        height={15}
        rx={7}
        fill={DEEP}
        stroke={EDGE}
        strokeWidth={1.8}
      />
    </>
  ),
  lights: (
    <>
      <path d="M-26 -208H26" stroke={WHITE} strokeWidth={5} strokeDasharray="6 4" />
      <path d="M-17 -323H17" stroke={BLUE} strokeWidth={5} strokeDasharray="5 3" />
      <circle className="beacon" cx={0} cy={-426} r={4.5} fill={RED} />
    </>
  ),
}

/** In district order, left to right (see STATIONS). */
const LANDMARKS: Art[] = [
  sortingYard,
  patternPlaza,
  signalSquare,
  wordWorkshop,
  vaultGate,
  relayTower,
]

const place = (district: number) => `translate(${(district + 0.5) * STRIP_W} ${VIEW_H})`

export function LandmarkBody({ district, fill }: { district: number; fill: string }) {
  return <g transform={place(district)}>{LANDMARKS[district]?.body(fill)}</g>
}

export function LandmarkLights({ district }: { district: number }) {
  return <g transform={place(district)}>{LANDMARKS[district]?.lights}</g>
}
