import { useCallback, useEffect, useState } from 'react'
import type { Beat, Mood } from '../../story/types'
import { SPEAKERS } from '../../story/script'
import { useTypewriter } from '../../hooks/useTypewriter'
import { clearHush, hushMusic, sfx } from '../../game/audio'
import SceneLayers from './SceneLayers'
import SceneCast from './SceneCast'
import DialogueBox from './DialogueBox'
import { StoryControls, StoryTopBar } from './Controls'

interface Props {
  /** The name from the login page, if there was one. */
  player: string
  beat: Beat
  chapterIndex: number
  chapterCount: number
  isLast: boolean
  isFirst: boolean
  onNext: () => void
  onBack: () => void
  onSkip: () => void
  sound: boolean
  onToggleSound: () => void
  reduced: boolean
  /** The launch is still parting its clouds, or the story is fading out: hold the line and
      the keys. */
  arriving: boolean
}

export default function Stage({
  player,
  beat,
  chapterIndex,
  chapterCount,
  isLast,
  isFirst,
  onNext,
  onBack,
  onSkip,
  sound,
  onToggleSound,
  reduced,
  arriving,
}: Props) {
  const { shown, done, finish } = useTypewriter(beat.text, {
    interval: 24,
    instant: reduced,
    hold: arriving,
  })

  // When someone else is speaking Echo reacts to the scene. Once the bad uploads
  // start she stays worried for the rest of the story.
  const cheerful = beat.visual === 'city' || beat.visual === 'festival'
  const echoMood: Mood = (beat.speaker === 'echo' && beat.mood) || (cheerful ? 'happy' : 'worried')
  const boltMood: Mood =
    beat.speaker === 'bolt'
      ? (beat.mood ?? 'happy')
      : beat.speaker === 'trainer'
        ? 'happy'
        : 'blank'

  // Fire the beat's sound when the beat changes.
  useEffect(() => {
    if (beat.sfx && !arriving) sfx[beat.sfx]()
  }, [beat.id, beat.sfx, arriving])

  // Soft keys while the line types itself out.
  useEffect(() => {
    if (reduced || done || arriving) return
    sfx.type()
  }, [shown, reduced, done, arriving])

  // Hush the music under the reveal so the keystrokes read clearly, then let it
  // swell back as soon as the line finishes.
  useEffect(() => {
    if (reduced) return
    if (done) {
      clearHush()
      return
    }
    hushMusic()
    return () => clearHush()
  }, [done, reduced])

  const advance = useCallback(() => {
    if (arriving) return
    if (!done) {
      finish()
      return
    }
    onNext()
  }, [arriving, done, finish, onNext])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // On a button or link these two press it.
      const press = e.key === 'Enter' || e.key === ' '
      if (press && e.target instanceof Element && e.target.closest('button, a')) return
      if (e.key === 'ArrowRight' || press) {
        e.preventDefault()
        advance()
      } else if (e.key === 'ArrowLeft') {
        if (!isFirst) onBack()
      } else if (e.key === 'Escape') {
        onSkip()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [advance, isFirst, onBack, onSkip])

  /** The scenes in the city before the blackout. */
  const lit = ['city', 'festival', 'chaos'].includes(beat.visual)
  // Coming back to the city later is a normal scene change, not another arrival.
  const [leftCity, setLeftCity] = useState(false)
  if (!leftCity && !lit) setLeftCity(true)

  // Opened by the launch, so the first scene settles instead of fading in.
  const [fromLaunch] = useState(arriving)
  const settle = fromLaunch ? 'rise-in 0.7s ease-out 0.7s backwards' : undefined

  const speaker =
    beat.speaker === 'trainer' && player
      ? { ...SPEAKERS.trainer, name: `${player} (you)` }
      : SPEAKERS[beat.speaker]
  const shake = beat.fx?.includes('shake') ?? false

  // Scenes that share a backdrop share a key, so it doesn't fade in again between them.
  const backdrop = lit ? 'lit' : beat.visual === 'blackout' ? 'blackout' : 'bay'

  const showGrid = beat.visual === 'blackout' || beat.visual === 'plan' || beat.visual === 'map'
  const floorScene = backdrop === 'bay' && !showGrid

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden"
      onClick={advance}
      role="presentation"
    >
      {/* Keyed by scene, not by beat, so a backdrop holds still while people
          talk and only changes with the place. */}
      <div
        key={backdrop}
        className="absolute inset-0"
        style={{
          animation:
            fromLaunch && lit && !leftCity
              ? 'arrive-in 1.7s cubic-bezier(0.16, 1, 0.3, 1) both'
              : 'scene-in 0.6s ease-out both',
        }}
      >
        {/* On its own element: one element can't run both animations. */}
        <div className={`absolute inset-0 ${shake ? 'animate-shake' : ''}`}>
          <SceneLayers visual={beat.visual} fx={beat.fx ?? []} beatId={beat.id} still={reduced} />
        </div>
      </div>

      {/* Soft darkening so dialogue stays readable over bright scenes */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-navy-950/90 via-navy-950/40 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-navy-950/70 to-transparent" />

      <StoryTopBar onSkip={onSkip} sound={sound} onToggleSound={onToggleSound} />

      {/* The cast sits high in the free space, except in the repair bay, where the
          bottom padding stands Bolt halfway down. 16.5rem is the height of the
          dialogue band, so this holds at any window size. */}
      <div
        className={`stage-column relative z-20 flex min-h-0 flex-1 justify-center px-4 ${
          floorScene
            ? 'items-end pt-20 pb-[clamp(3.5rem,calc(50vh_-_16.5rem),40rem)]'
            : 'items-start pb-4 pt-28 sm:pt-[8.5rem]'
        }`}
        style={{ animation: settle }}
      >
        <SceneCast
          visual={beat.visual}
          echoMood={echoMood}
          boltMood={boltMood}
          activeSpeaker={beat.speaker}
          fx={beat.fx ?? []}
        />
      </div>

      {/* Dialogue + controls form one bottom band. The horizontal padding and
          the bottom padding are deliberately identical, so the gap from the
          screen edge to Back/Next is the same on all three sides. */}
      <div
        className="story-band relative z-30 flex w-full flex-col gap-4 px-4 pb-4 sm:gap-6 sm:px-6 sm:pb-6"
        style={{ animation: settle }}
      >
        <DialogueBox
          speaker={speaker}
          text={beat.text}
          shown={shown}
          done={done}
          glitchy={beat.mood === 'glitch'}
          trainer={beat.speaker === 'trainer'}
        />
        <StoryControls
          onBack={onBack}
          onNext={advance}
          backDisabled={isFirst}
          nextLabel={isLast ? 'Meet the stations' : 'Next'}
          chapter={beat.chapter}
          chapterIndex={chapterIndex}
          chapterCount={chapterCount}
        />
      </div>
    </div>
  )
}
