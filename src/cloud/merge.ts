/* Decides which save a player gets when they sign in. No side effects, so it can be tested. */

import type { Level } from '../game/difficulty'
import type { Progress } from '../game/progress'
import type { ScanRecord } from '../game/scan'

/** Everything about a player that follows them between computers. */
export interface Save {
  progress: Progress
  level: Level | null
  scan: ScanRecord
}

function most(a: Record<string, number>, b: Record<string, number>): Record<string, number> {
  const out = { ...a }
  for (const [key, value] of Object.entries(b)) out[key] = Math.max(out[key] ?? 0, value)
  return out
}

/** Keeps the most of both, for play that hadn't reached the server yet. */
export function mergeSaves(server: Save, local: Save): Save {
  const wipes = [server.progress.wipes ?? 0, local.progress.wipes ?? 0]
  return {
    progress:
      // A reset on one side beats anything from before it.
      wipes[0] > wipes[1]
        ? server.progress
        : wipes[1] > wipes[0]
          ? local.progress
          : {
              ...server.progress,
              done: most(server.progress.done, local.progress.done),
              stars: most(server.progress.stars, local.progress.stars),
            },
    level: local.level ?? server.level,
    scan: {
      // The first score is the "before" one, so a later try never replaces it.
      pre: server.scan.pre ?? local.scan.pre,
      post: local.scan.post ?? server.scan.post,
      skippedPre: server.scan.skippedPre ?? local.scan.skippedPre,
    },
  }
}

export function chooseSave({
  cloud,
  local,
  owner,
  user,
  unsynced,
}: {
  /** What the server has, or null for an account that has never saved. */
  cloud: Save | null
  local: Save
  /** The account the local save belongs to, or null if it is from before there were accounts. */
  owner: string | null
  user: string
  /** The local save has changes that never reached the server. */
  unsynced: boolean
}): Save {
  const empty: Save = { progress: { done: {}, stars: {} }, level: null, scan: {} }
  // Somebody else's progress never moves into this account.
  const someoneElses = owner !== null && owner !== user
  if (!cloud) return someoneElses ? empty : local
  return owner === user && unsynced ? mergeSaves(cloud, local) : cloud
}
