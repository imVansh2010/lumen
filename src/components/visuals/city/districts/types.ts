import type { Kit } from '../kit'

/* A district is three places around a landmark, and every part of the station brings
   one of them back:
     0  front left    1  front right    2  back    3  the landmark in the middle

   Inside a place, z runs from the landmark (about 9) to the edge of the deck (28)
   and x from side to side. The landmark has a square of about 14 by 14. The front
   places stay lower, so they never hide the landmark. */

export interface District {
  places: [(k: Kit) => void, (k: Kit) => void, (k: Kit) => void]
  landmark: (k: Kit) => void
  /** Height of the landmark. */
  top: number
}
