import type { CSSProperties, RefObject } from 'react'
import { DISTRICT_COUNT } from '../../../game/blackout'
import { CITY_TOP, VIEW_H, VIEW_W } from './cityPlan'
import PowerUp from './PowerUp'
import type { PowerBand } from './power'
import Sky from './Sky'
import Skyline from './Skyline'

/** The city never gets narrower than this; smaller screens see its middle. */
const MIN_WIDTH = 900

const NO_BANDS: PowerBand[] = []
const ALL_LIT = Array.from({ length: DISTRICT_COUNT }, () => 1)

/** How tall the city stands, as CSS. It scales with the window's width. */
const CITY_HEIGHT = `max(100vw, ${MIN_WIDTH}px) * ${((VIEW_H - CITY_TOP) / VIEW_W).toFixed(4)}`

/** On a screen narrower than the city, slides it so `district` is in view. */
function slideTo(district: number): string {
  const offCenter = (0.5 - (district + 0.5) / DISTRICT_COUNT).toFixed(4)
  const spare = `max(0px, (${MIN_WIDTH}px - 100vw) / 2)`
  return `clamp(-1 * ${spare}, ${offCenter} * max(100vw, ${MIN_WIDTH}px), ${spare})`
}

/** Lumen at night: the sky and the city. */
export default function SkyCity({
  levels = ALL_LIT,
  blackout = false,
  bands = NO_BANDS,
  focus,
  cityRef,
  clearTop = '20rem',
}: {
  /** How much of each district is lit (0..1), left to right. Default: all of it. */
  levels?: number[]
  /** Plays the left-to-right power-down. */
  blackout?: boolean
  /** Districts that power up with an animation. */
  bands?: PowerBand[]
  /** The district to keep in view on narrow screens. Default: the middle. */
  focus?: number
  /** The block that holds the buildings, for effects that have to find them. */
  cityRef?: RefObject<HTMLDivElement>
  /** Room to keep free above the rooftops. The default clears Echo. On a wide,
      short window the city sinks below the edge to make it, so the buildings
      always keep their proportions. */
  clearTop?: string
}) {
  const slide = focus === undefined ? '0px' : slideTo(focus)
  const sink = `max(0px, ${CITY_HEIGHT} - (100vh - ${clearTop}))`
  const place: CSSProperties = {
    minWidth: MIN_WIDTH,
    transform: `translate(${slide}, ${sink})`,
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      <Sky />
      <div className="absolute inset-x-0 bottom-0 flex justify-center">
        <div ref={cityRef} className="relative w-full" style={place}>
          <Skyline levels={levels} blackout={blackout} bands={bands} />
          <PowerUp levels={levels} bands={bands} blackout={blackout} />
        </div>
      </div>
      {/* Haze at street level, so the towers fade out instead of ending. */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy-950 via-navy-950/60 to-transparent" />
    </div>
  )
}
