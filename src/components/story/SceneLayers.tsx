import type { BeatFx, VisualKey } from '../../story/types'
import { cutSeconds } from '../../game/blackout'
import Skyline from '../visuals/skyline/Skyline'
import { FULL_POWER, NO_POWER } from '../visuals/city/shows'
import { RepairBay } from '../visuals/RepairBay'
import { BadUploads, UploadStream } from '../visuals/DataCards'
import Confetti from '../visuals/Confetti'

interface Props {
  visual: VisualKey
  fx: BeatFx[]
  /** Current beat id, for the bad uploads that appear one by one. */
  beatId: string
  /** Lit areas per district, from saved progress. */
  lights: number[]
  /** Reduced motion. */
  still: boolean
}

/** The backdrop of a story scene and whatever is moving in it. */
export default function SceneLayers({ visual, fx, beatId, lights, still }: Props) {
  switch (visual) {
    case 'city':
      return <Skyline lights={FULL_POWER} />
    case 'festival':
      return (
        <>
          <Skyline lights={FULL_POWER} />
          <UploadStream />
          {fx.includes('confetti') && <Confetti />}
        </>
      )
    case 'chaos':
      return (
        <>
          <Skyline lights={FULL_POWER} />
          <BadUploads beatId={beatId} />
        </>
      )
    case 'blackout':
      // The first blackout beat starts with the city lit and cuts it district by
      // district; the beats after it stay dark.
      return fx.includes('blackout') ? (
        <>
          <Skyline lights={NO_POWER} before={FULL_POWER} at={cutSeconds} still={still} />
          <div
            className="absolute inset-0 bg-[#DCE9FF]"
            style={{ animation: 'blackout-flash 1.6s ease-out both' }}
          />
        </>
      ) : (
        <Skyline lights={NO_POWER} />
      )
    default:
      return <RepairBay lights={lights} />
  }
}
