import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { AREAS } from '../city/shows'
import { Pen } from './pen'
import { DECK, drawClouds, drawDistrict, drawFar, fit, reach, type Size } from './plan'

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

/** Just after sunset: the last of the red is right above the street. */
const LIT_SKY = 'linear-gradient(#0A1222, #17243D 38%, #344A6E 64%, #66708F 78%, #8D7686 87%)'

type Paint = (c: CanvasRenderingContext2D) => void

/** Many faint layers on top of each other leave a fine grid. A light blur takes it out. */
function smooth(canvas: HTMLCanvasElement, c: CanvasRenderingContext2D) {
  const copy = document.createElement('canvas')
  copy.width = canvas.width
  copy.height = canvas.height
  const k = copy.getContext('2d')
  if (!k) return
  k.filter = 'blur(3px)'
  k.drawImage(canvas, 0, 0)
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.clearRect(0, 0, canvas.width, canvas.height)
  c.drawImage(copy, 0, 0)
}

/** One drawn picture, in the units of the skyline. */
function Layer({
  size,
  zoom,
  from,
  to,
  paint,
  soft = false,
  style,
}: {
  size: Size
  zoom: number
  /** Cuts the picture to this part of the city. */
  from?: number
  to?: number
  paint: Paint
  /** Nothing in it has an edge, so it needs no extra pixels. */
  soft?: boolean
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
    const sharp = soft ? 1 : Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(width * sharp)
    canvas.height = Math.round(size.h * sharp)
    c.setTransform(scale * sharp, 0, 0, -scale * sharp, (left - x0) * sharp, street * sharp)
    paint(c)
    if (soft) smooth(canvas, c)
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

/** How much wider the clouds are than the screen, so they have room to drift. */
const DRIFT = 0.12

function Clouds({ size, zoom, lit }: { size: Size; zoom: number; lit: boolean }) {
  return (
    <div
      className="absolute inset-y-0"
      style={{
        left: `${-DRIFT * 50}%`,
        ['--drift' as string]: `${size.w * DRIFT * 0.45}px`,
        animation: 'cloud-drift 150s ease-in-out infinite alternate',
      }}
    >
      <Layer
        size={{ w: size.w * (1 + DRIFT), h: size.h }}
        zoom={zoom}
        paint={(c) => drawClouds(c, lit)}
        soft
      />
    </div>
  )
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
          <Clouds size={size} zoom={zoom} lit={false} />
          <div className="absolute inset-0" style={air}>
            <div className="absolute inset-0" style={{ background: LIT_SKY }} />
            <Layer size={size} zoom={zoom} paint={(c) => drawFar(c, true)} />
            <Clouds size={size} zoom={zoom} lit />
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
