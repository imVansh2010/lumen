import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CustomBlending,
  Group,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  Vector3,
  type Camera,
  type IUniform,
} from 'three'
import { DISTRICTS } from './districts'
import { LIGHT } from './kit'
import { CENTERS, landingOf, middleOf } from './plan'
import { random } from './random'
import { rgb } from './mesher'
import {
  beamFragment,
  burstVertex,
  cometVertex,
  dotFragment,
  flareVertex,
  ringFragment,
} from './shaders'
import {
  DISTRICT_TIMES,
  FINALE_BURSTS,
  FINALE_BURST_GAP,
  FINALE_TIMES,
  T_HIT,
  finaleLanding,
  finaleLaunch,
  type Show,
} from './shows'

/* The light that flies: comets, rings, beams and fireworks. */

type P3 = [number, number, number]
interface Comet {
  from: P3
  mid: P3
  to: P3
  at: number
  seconds: number
  size: number
}
interface Burst {
  at: number
  pos: P3
  radius: number
  color: number
}
/** A ring that runs outward, on the ground or standing in the air. */
interface Ring {
  at: number
  pos: P3
  radius: number
  seconds: number
  color: number
}
interface Beam {
  at: number
  pos: P3
  height: number
  width: number
  seconds: number
  color: number
}
interface Effects {
  comets: Comet[]
  bursts: Burst[]
  rings: Ring[]
  beams: Beam[]
}

/** Fireworks spread over `width`, one after the other. */
function fireworks(at: number, gap: number, center: P3, width: number, count: number): Burst[] {
  const rand = random(count * 13)
  const colors = [LIGHT.white, LIGHT.red, LIGHT.blue]
  return Array.from({ length: count }, (_, i) => ({
    at: at + i * gap,
    pos: [
      center[0] + (((i * 0.618) % 1) - 0.5) * width,
      center[1] + rand() * width * 0.16,
      center[2] + (rand() - 0.5) * width * 0.3,
    ],
    radius: width * (0.13 + rand() * 0.07),
    color: colors[i % 3],
  }))
}

const tops = DISTRICTS.map((d) => d.top)

function effectsFor(show: Show): Effects {
  const none: Effects = { comets: [], bursts: [], rings: [], beams: [] }
  const f = FINALE_TIMES

  if (show.kind === 'finale') {
    const top: P3 = [0, tops[5], 0]
    return {
      comets: CENTERS.slice(0, 5).map((c, d) => ({
        from: top,
        // Flatter toward the back, so it never leaves the top of the picture
        mid: [c.x * 0.5, tops[5] + 34 + Math.min(0, c.z) * 0.4, c.z * 0.5],
        to: [c.x, tops[d], c.z],
        at: finaleLaunch(d),
        seconds: f.flight,
        size: 6,
      })),
      rings: [
        { at: f.tower, pos: [0, 1.4, 0], radius: 40, seconds: 1.4, color: LIGHT.blue },
        // One where the light leaves, one where it arrives
        ...CENTERS.slice(0, 5).flatMap((c, d) => [
          { at: finaleLaunch(d), pos: top, radius: 16, seconds: 0.7, color: LIGHT.white },
          {
            at: finaleLanding(d),
            pos: [c.x, 1.4, c.z] as P3,
            radius: 40,
            seconds: 1.4,
            color: LIGHT.blue,
          },
        ]),
        { at: f.all, pos: [0, 1.6, 0], radius: 150, seconds: 2.4, color: LIGHT.deep },
      ],
      beams: [
        ...CENTERS.map((c, d) => ({
          at: f.all + d * 0.06,
          pos: [c.x, tops[d] - 4, c.z] as P3,
          height: 110,
          width: 8,
          seconds: 3.6,
          color: d % 2 ? LIGHT.white : LIGHT.blue,
        })),
      ],
      bursts: [
        ...CENTERS.slice(0, 5).map((c, d) => ({
          at: finaleLanding(d),
          pos: [c.x, tops[d], c.z] as P3,
          radius: 13,
          color: LIGHT.white,
        })),
        ...fireworks(f.all + 0.2, FINALE_BURST_GAP, [0, 72, -30], 210, FINALE_BURSTS),
      ],
    }
  }

  const { x, z } = CENTERS[show.district]
  if (show.kind === 'area') {
    // One light comes down out of the dark.
    const spot = landingOf(show.area)
    const landing: P3 = [x + spot.x, 1, z + spot.z]
    const from = spot.x < 0 ? -1 : 1
    const sky: P3 = [landing[0] + from * 26, 46, landing[2] - 26]
    return {
      ...none,
      comets: [
        {
          from: sky,
          mid: [(sky[0] + landing[0] * 2) / 3, 26, (sky[2] + landing[2] * 2) / 3],
          to: landing,
          at: T_HIT - 0.85,
          seconds: 0.85,
          size: 3,
        },
      ],
      rings: [
        {
          at: T_HIT,
          pos: [landing[0], 1.4, landing[2]],
          radius: 17,
          seconds: 1.1,
          color: LIGHT.blue,
        },
      ],
    }
  }

  const d = DISTRICT_TIMES
  const top = tops[show.district]
  return {
    // The three places send their light to the landmark.
    comets: [0, 1, 2].flatMap((area) => {
      const from = middleOf(area)
      return [0, 0.16, 0.32].map((wait) => ({
        from: [x + from.x, 2, z + from.z] as P3,
        mid: [x + from.x * 0.6, 17, z + from.z * 0.6] as P3,
        to: [x, 6, z] as P3,
        at: d.charge + wait,
        seconds: d.hit - d.charge - wait,
        size: 2.6,
      }))
    }),
    rings: [
      { at: d.hit, pos: [x, 1.4, z], radius: 34, seconds: 1.3, color: LIGHT.white },
      { at: d.hit + 0.35, pos: [x, 1.4, z], radius: 46, seconds: 1.7, color: LIGHT.blue },
    ],
    beams: [
      {
        at: d.hit + 0.75,
        pos: [x, top - 2, z],
        height: 90,
        width: 7,
        seconds: 3.6,
        color: LIGHT.blue,
      },
    ],
    bursts: fireworks(d.hit + 1.5, 0.42, [x, 38, z - 40], 150, 8),
  }
}

const COMET_DOTS = 70
const SPARKS = 150
const STREAK = 6

function points(attributes: [string, number, number[]][], material: ShaderMaterial): Points {
  const g = new BufferGeometry()
  for (const [name, size, data] of attributes)
    g.setAttribute(name, new BufferAttribute(new Float32Array(data), size))
  const p = new Points(g, material)
  p.frustumCulled = false
  return p
}

export function additive(
  vertexShader: string,
  fragmentShader: string,
  uniforms: Record<string, IUniform>,
) {
  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  })
}

/** Sparks cover what is behind them instead of adding to it, so red stays red in front of
    a blue sky. */
function sparks(vertexShader: string, uniforms: Record<string, IUniform>) {
  const material = additive(vertexShader, dotFragment, uniforms)
  material.blending = CustomBlending
  material.blendSrc = OneFactor
  material.blendDst = OneMinusSrcAlphaFactor
  return material
}

/** Builds the effects of one show. `update` moves the few that are not points. */
export function createEffects(
  show: Show,
  uniforms: Record<string, IUniform>,
): { root: Group; update: (t: number, camera: Camera) => void; dispose: () => void } {
  const { comets, bursts, rings, beams } = effectsFor(show)
  const root = new Group()

  if (comets.length) {
    const a: Record<string, number[]> = { from: [], mid: [], to: [], color: [], flight: [] }
    for (const c of comets) {
      for (let i = 0; i < COMET_DOTS; i++) {
        const back = i / (COMET_DOTS - 1)
        a.from.push(...c.from)
        a.mid.push(...c.mid)
        a.to.push(...c.to)
        a.color.push(...rgb(i < 8 ? LIGHT.white : LIGHT.blue))
        a.flight.push(c.at, c.seconds, back, c.size)
      }
    }
    root.add(
      points(
        [
          ['position', 3, a.from],
          ['aMid', 3, a.mid],
          ['aTo', 3, a.to],
          ['aColor', 3, a.color],
          ['aFlight', 4, a.flight],
        ],
        sparks(cometVertex, uniforms),
      ),
    )
  }

  if (bursts.length) {
    const a: Record<string, number[]> = { pos: [], dir: [], color: [], burst: [] }
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (const b of bursts) {
      const color = rgb(b.color)
      for (let i = 0; i < SPARKS; i++) {
        const y = 1 - (2 * (i + 0.5)) / SPARKS
        const r = Math.sqrt(1 - y * y)
        const reach = 0.86 + ((i * 37) % 11) / 70
        for (let k = 0; k < STREAK; k++) {
          a.pos.push(...b.pos)
          a.dir.push(Math.cos(i * golden) * r * reach, y * reach, Math.sin(i * golden) * r * reach)
          a.color.push(...color)
          a.burst.push(b.at, b.radius, b.radius * 0.042, k / STREAK)
        }
      }
    }
    root.add(
      points(
        [
          ['position', 3, a.pos],
          ['aDir', 3, a.dir],
          ['aColor', 3, a.color],
          ['aBurst', 4, a.burst],
        ],
        sparks(burstVertex, uniforms),
      ),
    )
  }

  const flare = (fragment: string, color: number) =>
    additive(flareVertex, fragment, {
      uLife: { value: 0 },
      uColor: { value: new Vector3(...rgb(color)) },
    })
  const square = new PlaneGeometry(1, 1)
  const ringMeshes = rings.map((r) => {
    const mesh = new Mesh(square, flare(ringFragment, r.color))
    mesh.position.set(...r.pos)
    mesh.rotation.x = -Math.PI / 2
    mesh.scale.setScalar(r.radius * 2)
    root.add(mesh)
    return mesh
  })
  const beamMeshes = beams.map((b) => {
    const mesh = new Mesh(square, flare(beamFragment, b.color))
    mesh.position.set(b.pos[0], b.pos[1] + b.height / 2, b.pos[2])
    mesh.scale.set(b.width, b.height, 1)
    root.add(mesh)
    return mesh
  })

  return {
    root,
    dispose: () =>
      root.traverse((o) => {
        if (!(o instanceof Mesh || o instanceof Points)) return
        o.geometry.dispose()
        o.material.dispose()
      }),
    update: (t, camera) => {
      ringMeshes.forEach((mesh, i) => {
        const life = (t - rings[i].at) / rings[i].seconds
        mesh.visible = life > 0 && life < 1
        mesh.material.uniforms.uLife.value = life
      })
      beamMeshes.forEach((mesh, i) => {
        const { at, seconds, height, pos } = beams[i]
        const s = t - at
        const life = Math.min(1, s / 0.25) * Math.min(1, Math.max(0, seconds - s) / (seconds * 0.6))
        mesh.visible = s > 0 && s < seconds
        mesh.material.uniforms.uLife.value = life
        // shoots up from the roof, always turned to the camera
        const grown = height * (1 - Math.exp(-7 * Math.max(0, s)))
        mesh.scale.y = grown
        mesh.position.y = pos[1] + grown / 2
        mesh.rotation.y = Math.atan2(camera.position.x - pos[0], camera.position.z - pos[2])
      })
    },
  }
}
