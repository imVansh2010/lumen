import { patternPlaza } from './patternPlaza'
import { relayTower } from './relayTower'
import { signalSquare } from './signalSquare'
import { sortingYard } from './sortingYard'
import type { District } from './types'
import { vaultGate } from './vaultGate'
import { wordWorkshop } from './wordWorkshop'

/** In station order. */
export const DISTRICTS: District[] = [
  sortingYard,
  patternPlaza,
  signalSquare,
  wordWorkshop,
  vaultGate,
  relayTower,
]
