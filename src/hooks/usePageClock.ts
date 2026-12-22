import { useState } from 'react'

/**
 * An `animationDelay` that puts a looping animation where it would be if it had run since
 * the page opened. Two copies of the same loop then always match, so Echo can move from one
 * screen to the next without a jump.
 */
export function usePageClock(): string {
  return useState(() => `${(-performance.now() / 1000).toFixed(3)}s`)[0]
}
