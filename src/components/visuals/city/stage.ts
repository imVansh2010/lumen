import {
  BufferAttribute,
  BufferGeometry,
  DepthTexture,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
  type IUniform,
} from 'three'
import { aim, poseAt, portrait } from './camera'
import { additive, createEffects } from './effects'
import { Mesher } from './mesher'
import { CENTERS, group, planCity } from './plan'
import { random } from './random'
import {
  GROUPS,
  cityFragment,
  cityVertex,
  cloudFragment,
  cloudVertex,
  dotFragment,
  skyFragment,
  skyVertex,
  starVertex,
} from './shaders'
import {
  AREAS,
  AREA_TIMES,
  DISTRICT_TIMES,
  FINALE_TIMES,
  LANDMARK,
  T_HIT,
  finaleLanding,
  type Show,
} from './shows'

/* The city is built once and stays. Every light-up borrows the same picture, and the
   cards on the map show photos of it. */

const LONG_AGO: number = -1000
const NEVER: number = 1e6
/** Seconds after the lights came on that a portrait shows. */
const PORTRAIT_TIME = 20

/** Where the light comes from, by moon or by lamp. */
const SUN = new Vector3(-0.52, 0.76, 0.5).normalize()
const SHADOW_SIZE = 3072
/** Half the width of the ground the shadows cover. */
const SHADOW_REACH = 128

const endOf = (show: Show) => {
  if (show.kind === 'finale') return FINALE_TIMES.content + 1
  if (show.kind === 'district') return DISTRICT_TIMES.end
  return AREA_TIMES.end
}

/** When every area gets power, loses it and flashes, and when its moving parts start. */
function wiring(lights: number[], show?: Show) {
  const on = Array.from({ length: GROUPS }, (_, g) =>
    g % AREAS < lights[Math.floor(g / AREAS)] ? LONG_AGO : NEVER,
  )
  const off = on.map(() => LONG_AGO)
  const surge = on.map(() => NEVER)
  let start = on
  if (show?.kind === 'area') {
    on[group(show.district, show.area)] = T_HIT
  } else if (show?.kind === 'district') {
    for (let a = 0; a < AREAS; a++) {
      const g = group(show.district, a)
      on[g] = a === LANDMARK ? DISTRICT_TIMES.hit : LONG_AGO
      surge[g] = DISTRICT_TIMES.hit + 0.55
    }
  } else if (show?.kind === 'finale') {
    const f = FINALE_TIMES
    // Everything was running already, and keeps doing so.
    start = on.map(() => LONG_AGO)
    for (let g = 0; g < GROUPS; g++) {
      const d = Math.floor(g / AREAS)
      const relay = d === CENTERS.length - 1
      off[g] = f.dark + d * 0.09
      surge[g] = f.all + Math.hypot(CENTERS[d].x, CENTERS[d].z) * 0.004
      on[g] = relay
        ? g % AREAS === LANDMARK
          ? f.tower
          : f.jump - 0.5 + (g % AREAS) * 0.12
        : finaleLanding(d) + (LANDMARK - (g % AREAS)) * 0.13
    }
  }
  return { on, off, surge, start }
}

/** Least pixels per screen pixel, and the milliseconds a frame may take. */
const SOFTEST = 0.6
const ROOM = 10

interface Playing {
  show: Show
  lights: number[]
  still: boolean
  /** Share of the width the picture moves to the right, for text on the left. */
  aside: number
}

export interface Visit {
  /** Jumps to the end of the show. */
  finish: () => void
  /** Gives the picture back. */
  leave: () => void
}

/** Lets the screen move on. The city is built in small steps, so nothing ever freezes. */
const pause = () =>
  new Promise<void>((done) => {
    requestAnimationFrame(() => setTimeout(done))
  })

async function build() {
  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'display:block;width:100%;height:100%'
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
    // Without a graphics card this would crawl. The flat skyline is better then.
    failIfMajorPerformanceCaveat: true,
  })
  const scene = new Scene()
  const camera = new PerspectiveCamera(34, 1, 2, 1000)
  const lit = CENTERS.map(() => 0)
  const uniforms: Record<string, IUniform> = {
    uTime: { value: 0 },
    uPixels: { value: 1 },
    uOn: { value: [] },
    uOff: { value: [] },
    uSurge: { value: [] },
    uCenter: { value: CENTERS.map((c) => new Vector2(c.x, c.z)) },
    uLit: { value: lit },
    uHidden: { value: CENTERS.map(() => 0) },
    uHaze: { value: new Vector3() },
    uClear: { value: 100 },
    uGlow: { value: 0 },
    uHorizon: { value: 0.6 },
    uSun: { value: SUN },
    uSunView: { value: new Matrix4() },
    uShadow: { value: null },
    uShadowStep: { value: 1 / SHADOW_SIZE },
  }
  const solid = (vertexShader: string, fragmentShader: string) =>
    new ShaderMaterial({ vertexShader, fragmentShader, uniforms })
  const points = (
    material: ShaderMaterial,
    count: number,
    data: Record<string, [number, (i: number) => number[]]>,
  ) => {
    const g = new BufferGeometry()
    for (const [name, [size, at]] of Object.entries(data)) {
      const all = Array.from({ length: count }, (_, i) => at(i)).flat()
      g.setAttribute(name, new BufferAttribute(new Float32Array(all), size))
    }
    const p = new Points(g, material)
    p.frustumCulled = false
    return p
  }

  // Sky, stars and clouds
  const sky = new Mesh(new PlaneGeometry(2, 2), solid(skyVertex, skyFragment))
  sky.material.depthWrite = false
  sky.renderOrder = -2
  sky.frustumCulled = false
  const rand = random(77)
  const stars = points(additive(starVertex, dotFragment, uniforms), 420, {
    position: [
      3,
      () => {
        const a = rand() * Math.PI * 2
        const y = 0.04 + rand() ** 1.4 * 0.9
        const r = Math.sqrt(1 - y * y)
        return [Math.cos(a) * r * 500, y * 500, Math.sin(a) * r * 500]
      },
    ],
    aSize: [1, () => [rand() ** 3]],
  })
  stars.renderOrder = -1
  const clouds = new Mesh(new PlaneGeometry(2000, 2000), solid(cloudVertex, cloudFragment))
  clouds.rotation.x = -Math.PI / 2
  clouds.position.y = -34

  // The city
  const walls = new Mesher()
  const material = solid(cityVertex, cityFragment)
  const city = await planCity(walls, material, pause)
  const buildings = walls.build()
  const { movers } = city
  const bridges = new Mesh(city.bridges.build(), material)
  scene.add(sky, stars, clouds, new Mesh(buildings, material), bridges, ...city.roots)

  // Nothing that throws a shadow ever moves, so the shadows are worked out once.
  const reach = SHADOW_REACH
  const sun = new OrthographicCamera(-reach, reach, reach, -reach, 1, 500)
  sun.position.copy(SUN).multiplyScalar(250)
  sun.lookAt(0, 0, 0)
  sun.updateMatrixWorld()
  const shadow = new WebGLRenderTarget(SHADOW_SIZE, SHADOW_SIZE, {
    depthTexture: new DepthTexture(SHADOW_SIZE, SHADOW_SIZE),
  })
  const casters = new Scene()
  casters.add(new Mesh(buildings, new MeshBasicMaterial()))
  await pause()
  renderer.setRenderTarget(shadow)
  renderer.render(casters, sun)
  renderer.setRenderTarget(null)
  uniforms.uShadow.value = shadow.depthTexture
  uniforms.uSunView.value
    .makeScale(0.5, 0.5, 0.5)
    .setPosition(0.5, 0.5, 0.5)
    .multiply(sun.projectionMatrix)
    .multiply(sun.matrixWorldInverse)

  // The parts that belong to the world around the city
  const around = [sky, stars, clouds]

  let playing: Playing | null = null
  let wires = wiring(lit)
  let effects: ReturnType<typeof createEffects> | null = null
  let start = 0
  let raf = 0

  const powered = (g: number, t: number) => {
    const up = Math.max(0, Math.min(1, (t - wires.on[g]) / 0.9))
    const down = 1 - Math.max(0, Math.min(1, (t - wires.off[g]) / 0.9))
    return Math.max(up, down)
  }

  /** Hides districts, and the bridges when the tower they lead to is gone. */
  const hide = (hidden: number[]) => {
    uniforms.uHidden.value = hidden
    bridges.visible = !hidden[CENTERS.length - 1]
  }
  const wire = () => {
    uniforms.uOn.value = wires.on
    uniforms.uOff.value = wires.off
    uniforms.uSurge.value = wires.surge
  }

  const horizon = new Vector3()
  const draw = (t: number) => {
    if (!playing) return
    const { show, aside } = playing
    uniforms.uTime.value = t
    let total = 0
    CENTERS.forEach((_, d) => {
      let sum = 0
      for (let a = 0; a < AREAS; a++) sum += powered(group(d, a), t) / AREAS
      lit[d] = sum
      total += sum / CENTERS.length
    })
    for (const m of movers) m.move(t - wires.start[m.group])
    const own = 'district' in show ? lit[show.district] : total
    const glow = total * 0.55 + own * 0.45
    uniforms.uGlow.value = glow
    uniforms.uHaze.value.set(0.026 + glow * 0.05, 0.05 + glow * 0.1, 0.108 + glow * 0.2)

    const pose = poseAt(show, t)
    aim(camera, pose, canvas.clientWidth, canvas.clientHeight, aside)
    uniforms.uClear.value = camera.position.distanceTo(horizon.set(pose.x, pose.y, pose.z)) - 20
    camera.updateMatrixWorld()
    camera.getWorldDirection(horizon)
    horizon.setY(0).normalize().multiplyScalar(800).add(camera.position)
    uniforms.uHorizon.value = horizon.project(camera).y * 0.5 + 0.5
    effects?.update(t, camera)
    renderer.render(scene, camera)
  }

  let sharp = Math.min(window.devicePixelRatio || 1, 2)
  const now = () => (playing?.still ? endOf(playing.show) : (performance.now() - start) / 1000)
  const resize = () => {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight]
    if (!w || !h) return
    renderer.setPixelRatio(sharp)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    uniforms.uPixels.value = (h * sharp) / (2 * Math.tan((camera.fov * Math.PI) / 360))
  }

  // A slow computer gets a softer picture instead of a jerky one. It is settled between
  // shows, so a light-up never changes halfway: by timing a few frames up front, and by
  // counting the late ones while a show plays.
  let last = 0
  let late = 0
  let frames = 0
  const settle = () => {
    if (frames > 60 && late / frames > 0.12) sharp = Math.max(SOFTEST, sharp * 0.75)
    late = 0
    frames = 0
  }
  const calibrate = async () => {
    const gl = renderer.getContext()
    const pixel = new Uint8Array(4)
    const [w, h] = [window.innerWidth, window.innerHeight]
    renderer.setPixelRatio(sharp)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    aim(camera, poseAt({ kind: 'finale' }, FINALE_TIMES.all), w, h, 0)
    const frame = () => {
      const from = performance.now()
      renderer.render(scene, camera)
      // Reading a pixel waits until the graphics card is really done
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
      return performance.now() - from
    }
    // The first one also sends the whole city to the graphics card, so it doesn't count.
    await renderer.compileAsync(scene, camera)
    await pause()
    frame()
    await pause()
    const first = frame()
    await pause()
    const ms = Math.min(first, frame())
    if (ms > ROOM) sharp = Math.max(SOFTEST, sharp * Math.sqrt(ROOM / ms))
  }
  const loop = (time: number) => {
    raf = requestAnimationFrame(loop)
    const gap = time - last
    last = time
    if (gap < 250) {
      frames++
      if (gap > 22) late++
    }
    draw(now())
  }

  const observer = new ResizeObserver(() => {
    resize()
    draw(now())
  })
  observer.observe(canvas)
  wire()
  await calibrate()

  return {
    broken: () => renderer.getContext().isContextLost(),
    /** A cut-out picture of one district, as an image address. */
    portrait(d: number, lights: number[], w: number, h: number): string {
      const before = { wires, hidden: uniforms.uHidden.value }
      const extras = effects ? [...around, effects.root] : around
      wires = wiring(lights)
      wire()
      uniforms.uTime.value = PORTRAIT_TIME
      hide(CENTERS.map((_, other) => Number(other !== d)))
      bridges.visible = false
      for (const m of movers) m.move(PORTRAIT_TIME - wires.start[m.group])
      for (const o of extras) o.visible = false
      renderer.setPixelRatio(1)
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      uniforms.uPixels.value = h / (2 * Math.tan((camera.fov * Math.PI) / 360))
      const at = portrait(d)
      uniforms.uClear.value = at.away
      aim(camera, at, w, h, 0)
      renderer.render(scene, camera)
      const picture = canvas.toDataURL('image/webp', 0.9)
      // Back to what was playing
      for (const o of extras) o.visible = true
      wires = before.wires
      hide(before.hidden)
      wire()
      resize()
      draw(now())
      return picture
    },
    /** Plays a show inside `box`. `onLost` is called if the picture breaks down later. */
    play(box: HTMLElement, next: Playing, onLost: () => void): Visit {
      settle()
      canvas.addEventListener('webglcontextlost', onLost, { once: true })
      playing = next
      wires = wiring(next.lights, next.show)
      wire()
      const { show } = next
      hide(CENTERS.map((c) => Number('district' in show && c.z > CENTERS[show.district].z + 20)))
      effects?.dispose()
      if (effects) scene.remove(effects.root)
      effects = next.still ? null : createEffects(show, uniforms)
      if (effects) scene.add(effects.root)
      box.append(canvas)
      resize()
      // Compiles what is new before the clock starts, so the opening never stutters.
      start = performance.now()
      draw(next.still ? now() : 0)
      start = performance.now()
      cancelAnimationFrame(raf)
      if (!next.still) raf = requestAnimationFrame(loop)
      return {
        finish: () => {
          start = Math.min(start, performance.now() - endOf(show) * 1000)
        },
        leave: () => {
          canvas.removeEventListener('webglcontextlost', onLost)
          if (playing !== next) return
          playing = null
          cancelAnimationFrame(raf)
          canvas.remove()
        },
      }
    },
  }
}

let city: ReturnType<typeof build> | null = null

/** The one city, built the first time somebody asks. Fails if the browser can't draw it. */
export async function theCity() {
  const mine = city
  if (mine && !(await mine).broken()) return mine
  // Somebody else may have started a new one while this waited.
  if (city === mine) city = build()
  return city!
}
