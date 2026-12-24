import { SCAN, scoreScan, type ScanRecord, type ScanResult } from './scan'

/* The dev tools are on for everybody. `?dev=0` in the address hides them until the browser tab is
   closed, and `?dev` brings them back. */

const KEY = 'lumen.dev'

export function readDevFlag(): boolean {
  try {
    const params = new URLSearchParams(window.location.search)
    if (params.has('dev')) sessionStorage.setItem(KEY, params.get('dev') === '0' ? '0' : '1')
    return sessionStorage.getItem(KEY) !== '0'
  } catch {
    return true
  }
}

/** `?login=0` starts at the title instead of the login page. */
export function skipsLogin(): boolean {
  return new URLSearchParams(window.location.search).get('login') === '0'
}

export type DevScreen = 'welcome' | 'login' | 'title' | 'map' | 'scan-pre' | 'scan-post' | 'finale'

/** Where a dev jump drops you inside a station. */
export interface DevStart {
  section: number
  task: number
  /** Everything but `brief` and `play` opens a screen that comes after a part. */
  phase: 'brief' | 'play' | 'relight' | 'fail' | 'done'
}

/** A finished scan with every `n`th question wrong. */
function sampleResult(n: number): ScanResult {
  return scoreScan(Object.fromEntries(SCAN.map((q, i) => [q.id, i % n === 0 ? [] : q.answer])))
}

/** Made-up scores from before and after the course. */
export function sampleScan(): ScanRecord {
  return { pre: sampleResult(2), post: sampleResult(8) }
}
