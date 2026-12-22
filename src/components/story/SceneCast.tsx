import type { ReactNode } from 'react'
import type { BeatFx, Mood, VisualKey } from '../../story/types'
import EchoOrb from '../visuals/EchoOrb'
import Bolt from '../visuals/Bolt'
import PowerGrid from '../visuals/PowerGrid'
import { Workbench } from '../visuals/RepairBay'

interface Props {
  visual: VisualKey
  echoMood: Mood
  boltMood: Mood
  activeSpeaker: string
  fx: BeatFx[]
  /** Lit lights per district, so the district map reflects real progress. */
  lights: number[]
}

function CharacterSpot({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <div
      className="relative transition-all duration-500"
      style={{
        opacity: active ? 1 : 0.72,
        transform: active ? 'scale(1.04)' : 'scale(0.94)',
        filter: active ? 'none' : 'brightness(0.9)',
      }}
    >
      {active && (
        <span
          className="pointer-events-none absolute inset-[-30%] rounded-full blur-2xl"
          style={{ background: 'radial-gradient(circle, rgba(156,200,255,0.3), transparent 70%)' }}
        />
      )}
      <div className="relative">{children}</div>
    </div>
  )
}

export default function SceneCast({
  visual,
  echoMood,
  boltMood,
  activeSpeaker,
  fx,
  lights,
}: Props) {
  const echoActive = activeSpeaker === 'echo'
  const boltActive = activeSpeaker === 'bolt' || activeSpeaker === 'trainer'
  const showBolt = ['shop', 'meetBolt', 'plan', 'map'].includes(visual)
  const showEcho = visual !== 'shop'
  const showGrid = visual === 'blackout' || visual === 'plan' || visual === 'map'
  const roomScene = !['city', 'festival', 'chaos', 'blackout'].includes(visual)

  return (
    <div className="flex w-full flex-col items-center justify-center gap-1 sm:gap-3">
      {showGrid && (
        <PowerGrid lights={lights} shutdown={visual === 'blackout' && fx.includes('blackout')} />
      )}

      <div
        className={`cast-row relative flex origin-bottom items-end justify-center gap-8 px-4 sm:gap-20 ${
          showGrid ? 'board-gap mt-10 sm:mt-12' : ''
        }`}
      >
        {/* soft ground shadow keeps the characters planted on screen */}
        <span
          className="pointer-events-none absolute bottom-[-0.625rem] left-1/2 h-5 w-[70%] max-w-md -translate-x-1/2 rounded-full bg-black/50 blur-lg"
          aria-hidden
        />
        {roomScene && <Workbench />}
        {showEcho && (
          /* In the repair shop Echo hovers over the ledge rather than resting
             her feet on it — a lift (not margin, which would resize the row)
             separates her from the bench while Bolt stays planted on it.
             roomScene is exactly the Bolt section (shop/meetBolt/plan/map), so
             bumping the lift raises her through every scene Bolt appears in. */
          <div className={roomScene ? 'translate-y-[-2.75rem]' : ''}>
            <CharacterSpot active={echoActive}>
              <EchoOrb mood={echoMood} size={visual === 'chaos' ? '8.25rem' : '7.625rem'} />
            </CharacterSpot>
          </div>
        )}
        {showBolt && (
          <CharacterSpot active={boltActive}>
            <Bolt
              mood={boltMood}
              size={visual === 'plan' || visual === 'map' ? '8.875rem' : '9.5rem'}
              waving={boltActive}
            />
          </CharacterSpot>
        )}
      </div>
    </div>
  )
}
