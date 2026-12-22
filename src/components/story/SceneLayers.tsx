import type { BeatFx, VisualKey } from '../../story/types'
import { STATIONS } from '../../story/districts'
import SkyCity from '../visuals/city/SkyCity'
import { RepairBay } from '../visuals/RepairBay'
import { BadUploads, UploadStream } from '../visuals/DataCards'
import Confetti from '../visuals/Confetti'

const NO_POWER = STATIONS.map(() => 0)

interface Props {
  visual: VisualKey
  fx: BeatFx[]
  /** Current beat id, for the bad uploads that appear one by one. */
  beatId: string
  /** How much of each district is lit (0..1), from saved progress. */
  levels: number[]
}

/** The backdrop of a story scene and whatever is moving in it. */
export default function SceneLayers({ visual, fx, beatId, levels }: Props) {
  switch (visual) {
    case 'city':
      return <SkyCity />
    case 'festival':
      return (
        <>
          <SkyCity />
          <UploadStream />
          {fx.includes('confetti') && <Confetti />}
        </>
      )
    case 'chaos':
      return (
        <>
          <SkyCity />
          <BadUploads beatId={beatId} />
        </>
      )
    case 'blackout':
      // The first blackout beat starts with the city lit and cuts it district by
      // district; the beats after it stay dark.
      return fx.includes('blackout') ? (
        <>
          <SkyCity blackout />
          <div
            className="absolute inset-0 bg-[#DCE9FF]"
            style={{ animation: 'blackout-flash 1.6s ease-out both' }}
          />
        </>
      ) : (
        <>
          <SkyCity levels={NO_POWER} />
          <div className="absolute inset-0 bg-navy-950/45" />
        </>
      )
    default:
      return <RepairBay levels={levels} />
  }
}
