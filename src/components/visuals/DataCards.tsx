import { useState, type CSSProperties } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

/* The things people send Echo. Drawn small, so each one has to read at a glance
   without its caption. */

type Art =
  | 'photo'
  | 'message'
  | 'audio'
  | 'map'
  | 'question'
  | 'video'
  | 'note'
  | 'drawing'
  | 'fakePhoto'
  | 'rumor'
  | 'shout'
  | 'secret'

const BLUE = '#9CC8FF'
const MID = '#3E6CB3'
const DARK = '#12264C'
const RED = '#EF4444'

const ART: Record<Art, JSX.Element> = {
  photo: (
    <>
      <rect width="80" height="56" fill={MID} />
      <circle cx="60" cy="15" r="7" fill="#fff" />
      <path d="M0 56L26 22L44 44L56 32L80 56Z" fill={DARK} />
      <path d="M26 22L19 31L26 29L32 30Z" fill="#fff" />
    </>
  ),
  message: (
    <>
      <path d="M8 8H60V34H26L16 44V34H8Z" fill={BLUE} />
      <path d="M16 17H50M16 25H40" stroke={DARK} strokeWidth="3" />
      <path d="M34 40H72V52H34Z" fill={MID} />
    </>
  ),
  audio: (
    <path
      d="M10 24V32M18 18V38M26 10V46M34 20V36M42 6V50M50 16V40M58 22V34M66 14V42M74 25V31"
      stroke={BLUE}
      strokeWidth="4"
      strokeLinecap="round"
    />
  ),
  map: (
    <>
      <path d="M4 8L28 14L52 6L76 12V50L52 44L28 52L4 46Z" fill={MID} />
      <path d="M28 14V52M52 6V44" stroke={DARK} strokeWidth="2" />
      <path
        d="M12 38Q24 26 38 32T58 24"
        stroke="#fff"
        strokeWidth="2.5"
        strokeDasharray="4 4"
        fill="none"
      />
      <path d="M60 26C53 17 55 11 60 11S67 17 60 26Z" fill={RED} />
    </>
  ),
  question: (
    <>
      <path d="M12 6H68V42H44L34 52V42H12Z" fill={BLUE} />
      <path
        d="M33 19Q34 12 41 13Q48 15 45 21Q41 24 40 28"
        stroke={DARK}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="40" cy="35" r="2.6" fill={DARK} />
    </>
  ),
  video: (
    <>
      <rect width="80" height="56" fill={DARK} />
      <path d="M0 6H80M0 50H80" stroke={BLUE} strokeWidth="5" strokeDasharray="6 6" />
      <path d="M32 17L54 28L32 39Z" fill="#fff" />
    </>
  ),
  note: (
    <>
      <path d="M20 4H50L62 16V52H20Z" fill="#fff" />
      <path d="M50 4V16H62" fill={BLUE} />
      <path d="M27 22H54M27 30H54M27 38H46" stroke={MID} strokeWidth="3" />
    </>
  ),
  drawing: (
    <>
      <rect x="8" y="3" width="64" height="50" fill="#fff" />
      <path
        d="M40 9L45 21L58 22L48 30L51 43L40 36L29 43L32 30L22 22L35 21Z"
        fill={BLUE}
        stroke={MID}
        strokeWidth="2"
      />
      <path d="M14 47Q20 42 26 47" stroke={RED} strokeWidth="3" fill="none" />
    </>
  ),
  /* A shark swimming down a city street: the classic faked flood photo. */
  fakePhoto: (
    <>
      <rect width="80" height="56" fill={MID} />
      <path d="M0 36V12H14V36M20 36V4H36V36M56 36V9H70V36" fill={DARK} />
      <path d="M0 34Q10 30 20 34T40 34T60 34T80 34V56H0Z" fill={BLUE} />
      <path d="M36 39Q40 18 54 15Q49 28 55 39Z" fill="#33415C" />
      <path d="M28 44Q36 40 44 44T62 44" stroke="#fff" strokeWidth="2" fill="none" />
    </>
  ),
  rumor: (
    <>
      <path d="M4 6H36V24H18L11 31V24H4Z" fill={MID} />
      <path d="M42 14H76V32H70V39L62 32H42Z" fill={MID} />
      <path d="M20 28H58V46H40L31 54V46H20Z" fill="#fff" />
      <path
        d="M35 34Q36 31 39 31Q43 32 41 35Q39 37 39 39"
        stroke={RED}
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="39" cy="42.5" r="1.6" fill={RED} />
    </>
  ),
  shout: (
    <>
      <path d="M12 23L44 8V46L12 34Z" fill={RED} />
      <path d="M18 35L22 50H30L27 38Z" fill="#B91C1C" />
      <rect x="6" y="22" width="8" height="13" rx="2" fill="#fff" />
      <path
        d="M52 18L64 11M53 27H68M52 36L64 43"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </>
  ),
  secret: (
    <>
      <circle cx="20" cy="20" r="11" fill="none" stroke="#fff" strokeWidth="6" />
      <path d="M31 20H68M56 20V31M66 20V29" stroke="#fff" strokeWidth="6" />
      <rect x="8" y="39" width="64" height="13" rx="3" fill="#050B1A" />
      <path
        d="M16 45.5H64"
        stroke={RED}
        strokeWidth="5"
        strokeDasharray="0.1 9.5"
        strokeLinecap="round"
      />
    </>
  ),
}

function Picture({ art }: { art: Art }) {
  return (
    <svg viewBox="0 0 80 56" className="block w-full rounded-[0.2rem]">
      {ART[art]}
    </svg>
  )
}

/** Where each upload starts, measured from Echo, and when it sets off. */
const UPLOADS: { art: Art; x: number; y: number; delay: number }[] = [
  { art: 'photo', x: -44, y: 40, delay: 0 },
  { art: 'question', x: 40, y: 44, delay: 0.75 },
  { art: 'audio', x: -22, y: 50, delay: 1.5 },
  { art: 'drawing', x: 24, y: 50, delay: 2.25 },
  { art: 'message', x: -46, y: 22, delay: 3 },
  { art: 'map', x: 46, y: 24, delay: 3.75 },
  { art: 'video', x: -32, y: 46, delay: 4.5 },
  { art: 'note', x: 34, y: 38, delay: 5.25 },
]

/** The Festival of Ideas: uploads leave the city and fly into Echo. With reduced
    motion they hang in the air around her. */
export function UploadStream() {
  const reduced = useReducedMotion()
  return (
    <div className="pointer-events-none absolute left-1/2 top-[15%] sm:top-[22%]" aria-hidden>
      {UPLOADS.map((u) => (
        <div
          key={u.art}
          className="absolute -left-7 -top-6 w-14 rounded-lg border border-white/30 bg-navy-900 p-1 sm:-left-9 sm:-top-7 sm:w-[4.5rem]"
          style={
            {
              '--x': `${u.x}vw`,
              '--y': `${u.y}vh`,
              '--tilt': `${u.x > 0 ? 10 : -10}deg`,
              transform:
                'translate(calc(var(--x) * 0.85), calc(var(--y) * 0.75)) rotate(var(--tilt))',
              animation: reduced
                ? undefined
                : `upload-fly 6s cubic-bezier(0.4, 0.1, 0.7, 0.8) ${u.delay}s both infinite`,
            } as CSSProperties
          }
        >
          <Picture art={u.art} />
        </div>
      ))}
    </div>
  )
}

/* The bad uploads, in the order the story names them. Each has a fixed slot, so
   a new one never moves the others, and the middle stays clear for Echo. There
   is no room for the inner two on a phone. */
const BAD_UPLOADS: { art: Art; caption: string; slot: string; tilt: number }[] = [
  {
    art: 'fakePhoto',
    caption: 'omg shark on Main Street',
    slot: 'left-[10%] top-[24%]',
    tilt: -3,
  },
  {
    art: 'rumor',
    caption: 'my cousin’s friend says the trains are haunted',
    slot: 'left-[27%] top-[42%] hidden sm:block',
    tilt: 2,
  },
  {
    art: 'shout',
    caption: 'EVERYONE PANIC NOW!!!',
    slot: 'right-[27%] top-[42%] hidden sm:block',
    tilt: -2,
  },
  {
    art: 'secret',
    caption: 'lol found Echo’s code',
    slot: 'right-[10%] top-[24%]',
    tilt: 3,
  },
]

/** How many bad uploads the story has named by each beat. */
const REVEALED: Record<string, number> = { 'c3-1': 3 }

/** Seconds until card `i` fades in. The last one waits for its own line, unless the scene
    opened on that line and all four come in together. */
const cardDelay = (i: number, openedOn: string) =>
  i === 3 && openedOn === 'c3-1' ? 0.7 : 0.7 + i * 0.6

export function BadUploads({ beatId }: { beatId: string }) {
  const [openedOn] = useState(beatId)
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at 50% 24%, rgba(239,68,68,0.38), transparent 60%)',
          animation: 'alert-in 2.4s ease-in-out both',
        }}
      />
      {BAD_UPLOADS.slice(0, REVEALED[beatId] ?? BAD_UPLOADS.length).map((u, i) => (
        // The tilt sits on the outer box, so the entrance can't overwrite it.
        <div key={u.art} className={`absolute ${u.slot}`} style={{ rotate: `${u.tilt}deg` }}>
          <div
            className="w-28 rounded-xl border border-danger-500/70 bg-navy-900 p-1.5 sm:w-40 sm:p-2"
            style={{
              willChange: 'transform, opacity',
              animation: `card-in 1.4s cubic-bezier(0.22, 1, 0.36, 1) ${cardDelay(i, openedOn)}s both`,
            }}
          >
            <Picture art={u.art} />
            <p className="mt-1.5 text-left text-sm leading-tight text-white/90 sm:text-base">
              {u.caption}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
