import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { AREAS } from '../city/shows'
import { Pen } from './pen'
import { CITY_WIDTH, DECK, drawDistrict, drawFar, reach } from './plan'

/* Lumen from the side, behind the title, the story and the map. Everything is drawn
   once. When power comes or goes, finished pictures fade into each other, so nothing
   is drawn while something moves. */

interface Props {
  /** Lit areas per district, left to right, once everything has happened. */
  lights: number[]
  /** What was lit before. Districts that differ change at `at`. */
  before?: number[]
  /** Seconds until district `d` changes. */
  at?: (district: number) => number
  /** Reduced motion: only show how it ends. */
  still?: boolean
  /** Bigger than it would be by itself, for a small frame. */
  zoom?: number
}

interface Size {
  w: number
  h: number
}

/** Fits the city to the screen: pixels per unit, and where the street is. */
function fit({ w, h }: Size, zoom: number) {
  const [wide, tall] = [w / CITY_WIDTH, h / 900]
  // Upright screens show the middle of the city instead of a very small one.
  const scale = (wide < tall ? Math.max(wide, tall * 0.68) : tall) * zoom
  return { scale, street: h * 0.86, left: (w - CITY_WIDTH * scale) / 2 }
}

type Paint = (c: CanvasRenderingContext2D) => void

/** One drawn picture, in the units of the skyline. */
function Layer({
  size,
  zoom,
  from,
  to,
  paint,
  style,
}: {
  size: Size
  zoom: number
  /** Cuts the picture to this part of the city. */
  from?: number
  to?: number
  paint: Paint
  style?: CSSProperties
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { scale, street, left } = fit(size, zoom)
  const x0 = from === undefined ? 0 : Math.max(0, Math.floor(left + from * scale))
  const x1 = to === undefined ? size.w : Math.min(size.w, Math.ceil(left + to * scale))
  const width = Math.max(0, x1 - x0)

  useLayoutEffect(() => {
    const canvas = ref.current
    const c = canvas?.getContext('2d')
    if (!canvas || !c || !width) return
    const sharp = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(width * sharp)
    canvas.height = Math.round(size.h * sharp)
    c.setTransform(scale * sharp, 0, 0, -scale * sharp, (left - x0) * sharp, street * sharp)
    paint(c)
    // `paint` is new on every render, but only depends on what is listed in `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, size.h, scale, left, x0, street])

  if (!width) return null
  return (
    <canvas
      ref={ref}
      className="absolute top-0"
      style={{ left: x0, width, height: size.h, ...style }}
    />
  )
}

const district = (d: number, lit: number): Paint => {
  return (c) => {
    const [on, off] = [new Pen(c, true), new Pen(c, false)]
    drawDistrict(d, (area) => (area < lit ? on : off))
  }
}

const total = (lights: number[]) => lights.reduce((a, b) => a + b, 0) / (lights.length * AREAS)

export default function Skyline({ lights, before = lights, at = () => 0, still, zoom = 1 }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<Size | null>(null)

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const from = still ? lights : before
  const [was, is] = [total(from), total(lights)]
  const times = lights.map((_, d) => at(d))
  const [first, last] = [Math.min(...times), Math.max(...times) + 1]
  const street = size ? fit(size, zoom).street : 0
  const deck = size ? fit(size, zoom).scale * DECK : 0

  /** The glow of the whole city follows its districts. */
  const air: CSSProperties =
    was === is
      ? { opacity: is }
      : {
          ['--from' as string]: was,
          ['--to' as string]: is,
          animation: `power-shift ${last - first}s linear ${first}s both`,
        }

  return (
    <div
      ref={box}
      className="absolute inset-0 overflow-hidden"
      style={{ background: 'linear-gradient(#050A16, #0A1429 55%, #101E3A 86%)' }}
      aria-hidden
    >
      {size && (
        <>
          <Layer size={size} zoom={zoom} paint={(c) => drawFar(c, false)} />
          <div className="absolute inset-0" style={air}>
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(#0A1836, #16315F 45%, #3D6BAE 86%)' }}
            />
            <Layer size={size} zoom={zoom} paint={(c) => drawFar(c, true)} />
          </div>
          {lights.map((lit, d) => {
            const [l, r] = reach(d)
            const place = { size, zoom, from: l, to: r }
            const off = from[d] > lit
            return (
              <div key={d}>
                <Layer
                  key={`a${off ? lit : from[d]}`}
                  {...place}
                  paint={district(d, off ? lit : from[d])}
                />
                {from[d] !== lit && (
                  <Layer
                    key={`b${from[d]}-${lit}`}
                    {...place}
                    paint={district(d, off ? from[d] : lit)}
                    style={{
                      animation: `${off ? 'lights-out 1s linear' : 'power-rise 0.9s ease-out'} ${times[d]}s both`,
                    }}
                  />
                )}
              </div>
            )
          })}
          {/* The deck, then nothing but mist */}
          <div
            className="absolute inset-x-0 bottom-0"
            style={{ top: street + deck - 1, background: 'linear-gradient(#0A1428, #060C1A)' }}
          />
        </>
      )}
    </div>
  )
}
