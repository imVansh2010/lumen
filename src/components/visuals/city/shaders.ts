/* The whole city runs on these shaders. Each one works out its picture
   from the time alone: a light knows which area it is wired to and how long after
   that area's power it comes on. */

export const GROUPS = 24

const POWER = /* glsl */ `
uniform float uTime;
uniform float uOn[${GROUPS}];
uniform float uOff[${GROUPS}];
uniform float uSurge[${GROUPS}];
uniform vec2 uCenter[6];
/** 1 for districts that would stand between the camera and the show. */
uniform float uHidden[6];
const vec4 NOWHERE = vec4(2.0, 2.0, 2.0, 1.0);

/** 0 off, 1 on. Goes out at uOff and comes back at uOn plus the light's own delay. */
float powerAt(float on, float off, float late, float fade) {
  float up = smoothstep(0.0, fade, uTime - on - late);
  float down = 1.0 - smoothstep(0.0, 0.7, uTime - off - late * 0.25);
  return max(up, down);
}
/** A short white flash right after a light comes on. */
float flashAt(float at) {
  float s = uTime - at;
  return s < 0.0 ? 0.0 : smoothstep(0.0, 0.06, s) * exp(-s * 3.2);
}
/** The second wave, running outward from the landmark. */
float surgeAt(int g, vec3 world) {
  float d = distance(world.xz, uCenter[g / 4]) + max(0.0, world.y) * 0.4;
  return flashAt(uSurge[g] + d * 0.024);
}
`

const HAZE = /* glsl */ `
uniform vec3 uHaze;
/** Haze starts behind whatever the camera looks at. */
uniform float uClear;
float hazeAt(vec3 view) { return clamp((length(view) - uClear) / 330.0, 0.0, 0.72); }
`

/* ------------------------------ Buildings ------------------------------ */

export const cityVertex = /* glsl */ `
${POWER}
uniform mat4 uSunView;
attribute vec3 aColor;
/** kind, group, delay */
attribute vec3 aInfo;
attribute vec3 aFace;
varying vec3 vColor;
varying vec3 vNormal;
varying vec3 vWorld;
varying vec3 vView;
varying vec3 vFace;
varying vec3 vSun;
varying float vLate;
flat varying int vKind;
flat varying float vOn;
flat varying float vOff;
varying float vSurge;

void main() {
  int g = int(aInfo.y + 0.5);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec4 view = viewMatrix * world;
  vColor = aColor;
  vNormal = normalize(mat3(modelMatrix) * normal);
  vWorld = world.xyz;
  vView = view.xyz;
  vFace = aFace;
  vSun = (uSunView * vec4(world.xyz + vNormal * 0.16, 1.0)).xyz;
  vKind = int(aInfo.x + 0.5);
  vLate = aInfo.z;
  vOn = uOn[g];
  vOff = uOff[g];
  vSurge = surgeAt(g, world.xyz);
  gl_Position = uHidden[g / 4] > 0.5 ? NOWHERE : projectionMatrix * view;
}
`

export const cityFragment = /* glsl */ `
${POWER}
${HAZE}
uniform vec3 uSun;
uniform sampler2D uShadow;
uniform float uShadowStep;
varying vec3 vColor;
varying vec3 vNormal;
varying vec3 vWorld;
varying vec3 vView;
varying vec3 vFace;
varying vec3 vSun;
varying float vLate;
flat varying int vKind;
flat varying float vOn;
flat varying float vOff;
varying float vSurge;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
/** 0 in the shadow of a building, 1 in the open. */
float open() {
  float sum = 0.0;
  for (int x = -1; x <= 1; x++)
    for (int y = -1; y <= 1; y++)
      sum += step(vSun.z - 0.0012, texture2D(uShadow, vSun.xy + vec2(x, y) * uShadowStep).r);
  return sum / 9.0;
}

void main() {
  vec3 n = normalize(vNormal);
  float key = max(0.0, dot(n, uSun)) * open();
  // Walls get darker toward the ground, which keeps everything standing on it.
  float corner = mix(0.74, 1.0, max(smoothstep(0.0, 3.0, vWorld.y), abs(n.y)));

  // Without power there is only the moon: the shapes, and hardly any color.
  float gray = dot(vColor, vec3(0.3, 0.5, 0.2));
  vec3 night = mix(vec3(gray), vColor, 0.3) * vec3(0.13, 0.2, 0.38) * (0.42 + 0.9 * key) * corner;
  // With power every color comes back.
  vec3 day = vColor * (vec3(0.54, 0.59, 0.68) * corner + vec3(0.6, 0.63, 0.67) * key);

  float late = vLate + max(0.0, vWorld.y) * 0.03;
  float lit = powerAt(vOn, vOff, late, 0.45);
  float flash = max(flashAt(vOn + late), vSurge * 0.8);
  vec3 c = mix(night, day, lit) + lit * flash * vec3(0.12, 0.18, 0.3);

  if (vKind == 1) {
    float style = floor(vFace.z / 100.0);
    float seed = vFace.z - style * 100.0;
    vec2 id = floor(vFace.xy);
    vec2 f = fract(vFace.xy);
    vec2 px = fwidth(vFace.xy);
    // How much wall there is around the glass
    vec2 rim = style < 0.5 ? vec2(-1.0, 0.24) : style < 1.5 ? vec2(0.2) : style < 2.5 ? vec2(0.26, -1.0) : vec2(0.06, 0.1);
    // Every fifteenth floor is for machines and has no windows
    float machines = step(13.5, mod(id.y, 15.0));
    vec2 soft = px * 0.75 + 0.015;
    vec2 e = smoothstep(rim - soft, rim + soft, f) * (1.0 - smoothstep(1.0 - rim - soft, 1.0 - rim + soft, f));
    vec2 share = 1.0 - 2.0 * max(rim, 0.0);
    float pane = mix(e.x * e.y, share.x * share.y, smoothstep(0.45, 1.1, max(px.x, px.y)));
    pane *= (1.0 - machines) * step(0.0, vFace.y);
    // Tenants rent a few floors each, so light comes in blocks
    float tenant = floor(id.y / 3.0);
    float suite = floor(id.x / 4.0);
    float pick = hash(vec2(tenant, seed));
    float rented = step(0.2, pick) * step(0.24, hash(vec2(suite + 17.0, tenant + seed)));
    float wait = late + hash(vec2(seed, tenant)) * 0.3;
    float on = powerAt(vOn, vOff, wait, 0.12) * rented;
    vec3 tone = pick > 0.62 ? vec3(0.88, 0.94, 1.0) : pick > 0.4 ? vec3(0.7, 0.83, 0.98) : vec3(0.47, 0.63, 0.87);
    vec3 glass = mix(vec3(0.02, 0.036, 0.075), vec3(0.075, 0.125, 0.215), lit);
    c = mix(c, mix(glass, tone * (0.92 + 0.3 * flashAt(vOn + wait)), on), pane);
  } else if (vKind == 2) {
    float on = powerAt(vOn, vOff, vLate, 0.12);
    float spark = max(flashAt(vOn + vLate), vSurge);
    // Switched off, a lamp is just dark glass.
    vec3 glass = vec3(0.03, 0.05, 0.105) * (0.6 + key);
    c = mix(glass, vColor * (0.94 + 0.3 * spark), on);
  }
  gl_FragColor = vec4(mix(c, uHaze, hazeAt(vView)), 1.0);
}
`

/* -------------------------------- Dots --------------------------------- */

/** One soft dot, for stars, sparks and the light that flies. */
export const dotFragment = /* glsl */ `
varying vec3 vColor;
void main() {
  float r = 1.0 - min(1.0, length(gl_PointCoord - 0.5) * 2.0);
  gl_FragColor = vec4(vColor * (r * r * 0.55 + pow(r, 6.0) * 1.2), 1.0);
}
`

/* A light that flies: many dots on one curve, each a little behind the last. */
export const cometVertex = /* glsl */ `
uniform float uTime;
uniform float uPixels;
attribute vec3 aMid;
attribute vec3 aTo;
attribute vec3 aColor;
/** start, seconds in the air, place in the tail (0 head .. 1), size */
attribute vec4 aFlight;
varying vec3 vColor;
void main() {
  float raw = (uTime - aFlight.x) / aFlight.y;
  float u = clamp(raw - aFlight.z * 0.34, 0.0, 1.0);
  u = u * u * (1.7 - 0.7 * u);
  float v = 1.0 - u;
  vec3 p = v * v * position + 2.0 * v * u * aMid + u * u * aTo;
  float seen = step(aFlight.z * 0.34, raw) * (1.0 - smoothstep(1.0, 1.4, raw)) * step(u, 0.9999);
  float tail = 1.0 - aFlight.z;
  vColor = aColor * seen * tail * tail;
  vec4 view = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * view;
  gl_PointSize = aFlight.w * (0.25 + 0.75 * tail) * uPixels / max(1.0, -view.z);
}
`

export const burstVertex = /* glsl */ `
uniform float uTime;
uniform float uPixels;
attribute vec3 aDir;
attribute vec3 aColor;
/** start, radius, size, place in the streak (0 head .. 1) */
attribute vec4 aBurst;
varying vec3 vColor;
void main() {
  float age = uTime - aBurst.x - aBurst.w * 0.16;
  float life = clamp(age / 2.3, 0.0, 1.0);
  vec3 p = position + aDir * aBurst.y * (1.0 - exp(-2.6 * max(0.0, age)));
  p.y -= 1.5 * age * age;
  float fade = step(0.0, age) * (1.0 - smoothstep(0.3, 0.72, life)) * (1.0 - aBurst.w * 0.8);
  float shimmer = life < 0.4 ? 1.0 : 0.6 + 0.4 * sin(uTime * 24.0 + aDir.x * 40.0);
  vColor = mix(aColor, vec3(1.0), exp(-age * 5.0)) * fade * shimmer;
  vec4 view = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * view;
  gl_PointSize = aBurst.z * uPixels / max(1.0, -view.z);
}
`

/* --------------------------- Rings and beams --------------------------- */

export const flareVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`
/** A ring that runs outward on a flat square. uLife goes 0..1. */
export const ringFragment = /* glsl */ `
uniform float uLife;
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  float r = length(vUv - 0.5) * 2.0;
  float at = 1.0 - pow(1.0 - uLife, 2.4);
  float line = smoothstep(at - 0.12, at, r) * (1.0 - smoothstep(at, at + 0.025, r));
  float seen = step(0.0001, uLife) * pow(1.0 - uLife, 1.4) * (1.0 - smoothstep(0.93, 1.0, r));
  gl_FragColor = vec4(uColor * line * line * line * seen, 1.0);
}
`
/** A column of light, brightest in the middle and at the bottom. */
export const beamFragment = /* glsl */ `
uniform float uLife;
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  float x = 1.0 - abs(vUv.x - 0.5) * 2.0;
  float y = 1.0 - vUv.y;
  float core = (pow(x, 9.0) + pow(x, 2.5) * 0.3) * smoothstep(0.0, 0.1, vUv.y);
  gl_FragColor = vec4(uColor * core * y * y * uLife, 1.0);
}
`

/* --------------------------------- Sky --------------------------------- */

export const skyVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`
export const skyFragment = /* glsl */ `
uniform float uGlow;
uniform float uHorizon;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  float up = vUv.y - uHorizon;
  vec3 dark = mix(vec3(0.035, 0.066, 0.138), vec3(0.012, 0.024, 0.055), smoothstep(0.0, 0.42, up));
  vec3 light = vec3(0.1, 0.2, 0.42) * exp(-max(up, 0.0) * 6.5) * uGlow;
  // hides the steps in such a slow gradient
  float grain = (hash(gl_FragCoord.xy) - 0.5) / 160.0;
  gl_FragColor = vec4(dark + light + grain, 1.0);
}
`

export const starVertex = /* glsl */ `
attribute float aSize;
varying vec3 vColor;
void main() {
  vColor = vec3(0.75, 0.86, 1.0) * (0.35 + aSize * 0.4);
  gl_Position = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
  gl_PointSize = 2.0 + aSize * 2.6;
}
`

export const cloudVertex = /* glsl */ `
varying vec3 vWorld;
varying vec3 vView;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vec4 view = viewMatrix * world;
  vView = view.xyz;
  gl_Position = projectionMatrix * view;
}
`
/** The sea of clouds under the city. It picks up light from lit districts. */
export const cloudFragment = /* glsl */ `
uniform float uTime;
uniform vec2 uCenter[6];
uniform float uLit[6];
uniform float uGlow;
varying vec3 vWorld;
varying vec3 vView;
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
void main() {
  vec2 p = vWorld.xz * 0.012 + vec2(uTime * 0.006, 0.0);
  float n = noise(p) * 0.55 + noise(p * 2.3 + 7.0) * 0.3 + noise(p * 5.1) * 0.15;
  float puff = smoothstep(0.3, 0.85, n);
  vec3 c = mix(vec3(0.016, 0.03, 0.066), vec3(0.062, 0.105, 0.2), puff);
  for (int i = 0; i < 6; i++) {
    float d = distance(vWorld.xz, uCenter[i]);
    c += uLit[i] * vec3(0.055, 0.13, 0.32) * exp(-d * d / 3000.0) * (0.35 + 0.65 * puff);
  }
  // Fades into the sky's own color at the horizon.
  vec3 far = vec3(0.035, 0.066, 0.138) + vec3(0.1, 0.2, 0.42) * uGlow;
  gl_FragColor = vec4(mix(c, far, smoothstep(120.0, 760.0, length(vView))), 1.0);
}
`
