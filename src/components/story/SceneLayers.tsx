import { useState } from 'react'
import type { BeatFx, VisualKey } from '../../story/types'
import { cutSeconds } from '../../game/blackout'
import { BEATS } from '../../story/script'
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
  /** Reduced motion. */
  still: boolean
}

/** Seconds until district `d` lights up, once the launch clouds have parted. */
const wakeAt = (d: number) => 0.9 + d * 0.32

/** The lit city, shared by every scene before the blackout, so it holds still while what is
    in front of it changes. The title leaves the city dark. It lights up when the story opens,
    and stays lit when somebody comes back to it from a later scene. */
function LitCity({ visual, fx, beatId, still }: Props) {
  const [wake] = useState(beatId === BEATS[0].id)
  return (
    <>
      <Skyline
        lights={FULL_POWER}
        before={wake ? NO_POWER : FULL_POWER}
        at={wake ? wakeAt : undefined}
        still={still}
      />
      {visual !== 'city' && (
        <div
          className={`absolute inset-0 transition-[opacity,visibility] duration-1000 ${
            visual === 'festival' ? '' : 'invisible opacity-0'
          }`}
        >
          <UploadStream />
        </div>
      )}
      {fx.includes('confetti') && <Confetti />}
      {visual === 'chaos' && <BadUploads beatId={beatId} />}
    </>
  )
}

/** The backdrop of a story scene and whatever is moving in it. */
export default function SceneLayers(props: Props) {
  const { visual, fx, still } = props
  switch (visual) {
    case 'city':
    case 'festival':
    case 'chaos':
      return <LitCity {...props} />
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
      return <RepairBay />
  }
}
