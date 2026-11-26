import type { VisualKey } from './types'

/** Where the story is happening — shown as a small chip so players can follow along. */
export const SCENE_LABELS: Record<VisualKey, string> = {
  city: 'Lumen · above the clouds',
  festival: 'Lumen · Festival of Ideas',
  chaos: 'Lumen · bad data',
  blackout: 'Lumen · all lights out',
  shop: 'Repair bay · ground floor',
  meetBolt: 'Repair bay · meet Bolt',
  plan: 'Repair bay · the plan',
  map: 'Lumen · all six districts',
}
