import { useEffect, useRef, useState } from 'react'
import { STATIONS } from '../../story/districts'
import { BEATS, CHAPTERS } from '../../story/script'
import { sectionsOf } from '../../game/stations'
import { STARS_PER_PART } from '../../game/tasks'
import { districtLights, type Progress } from '../../game/progress'
import { LEVELS, LEVEL_ORDER, type Level } from '../../game/difficulty'
import type { DevScreen, DevStart } from '../../game/dev'
import { chooseTrack, currentTrack } from '../../game/audio'
import { TRACKS, type TrackId } from '../../game/music'
import { IconCross } from '../ui/icons'
import { DevButton, Group, Note, Pick, Row } from './kit'

type Tab = 'go' | 'district' | 'save'

interface Props {
  /** The story has its own buttons in the corner, so the Dev button moves up. */
  raised: boolean
  inStation: boolean
  /** Where StationPlayer puts the controls of the open district. */
  onSlot: (el: HTMLElement | null) => void
  onScreen: (screen: DevScreen) => void
  onStory: (beat: number) => void
  onJump: (stationId: number, start: DevStart) => void
  progress: Progress
  onLights: (stationId: number, lights: number, stars: number) => void
  unlockAll: boolean
  onToggleUnlock: () => void
  level: Level | null
  onLevel: (level: Level) => void
  sound: boolean
  onToggleSound: () => void
  hasScan: boolean
  onSampleScan: () => void
  onClearScan: () => void
  onResetAll: () => void
}

const TABS: { id: Tab; name: string }[] = [
  { id: 'go', name: 'Go to' },
  { id: 'district', name: 'This district' },
  { id: 'save', name: 'Progress' },
]

const SCREENS: { id: DevScreen; name: string }[] = [
  { id: 'welcome', name: 'Welcome' },
  { id: 'login', name: 'Login' },
  { id: 'title', name: 'Title' },
  { id: 'map', name: 'Map' },
  { id: 'scan-pre', name: 'Scan: before' },
  { id: 'scan-post', name: 'Scan: after' },
  { id: 'finale', name: 'City finale' },
]

const isField = (el: EventTarget | null) =>
  el instanceof HTMLElement && el.matches('input, select, textarea')

/** The dev tools in the bottom left corner. Everybody gets them (see game/dev.ts). */
export default function DevPanel(props: Props) {
  const { raised, inStation, onSlot } = props
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<Tab>('go')
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '`' || e.ctrlKey || e.metaKey || e.altKey || isField(e.target)) return
      e.preventDefault()
      setOpen((o) => !o)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Keys pressed in here stay in here. The story listens to the whole window, and would
  // move on when somebody presses Enter on one of these buttons.
  useEffect(() => {
    const el = panel.current
    if (!open || !el) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '`' && !isField(e.target)) return
      e.stopPropagation()
      if (e.key === 'Escape') setOpen(false)
    }
    el.focus()
    el.addEventListener('keydown', onKey)
    return () => el.removeEventListener('keydown', onKey)
  }, [open])

  const close = () => setOpen(false)

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="Open the dev tools (` key)"
          className={`fixed left-3 z-[100] rounded-xl border border-white/30 bg-navy-900/90 px-3 py-1.5 text-base font-semibold text-white/80 transition-colors hover:border-white hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-glow ${
            raised ? 'bottom-[17.5rem] lg:bottom-28' : 'bottom-3'
          }`}
        >
          Dev
        </button>
      )}
      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-label="Dev tools"
          tabIndex={-1}
          className="fixed bottom-3 left-3 z-[100] flex h-[42rem] max-h-[calc(100dvh-1.5rem)] w-[27rem] max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-3xl border border-white/25 bg-navy-900 text-left shadow-2xl focus:outline-none"
          style={{ animation: 'rise-in 0.2s ease-out' }}
        >
          <div className="flex items-center justify-between px-5 pb-2 pt-4">
            <h2 className="font-display text-xl font-bold text-white">Dev tools</h2>
            <button
              type="button"
              onClick={close}
              aria-label="Close the dev tools"
              className="grid h-9 w-9 place-items-center rounded-xl text-white/60 transition-colors hover:bg-navy-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-glow"
            >
              <IconCross className="h-5 w-5" />
            </button>
          </div>
          <div className="flex gap-5 border-b border-white/10 px-5" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`-mb-px border-b-2 py-2 text-base font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-glow ${
                  tab === t.id
                    ? 'border-white text-white'
                    : 'border-transparent text-white/55 hover:text-white'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
          {/* All three stay mounted, so each keeps what was picked in it. */}
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-4">
            <div hidden={tab !== 'go'}>
              <GoTo {...props} close={close} />
            </div>
            <div hidden={tab !== 'district'}>
              {!inStation && <Note>Open a district to use these tools.</Note>}
              <div ref={onSlot} />
            </div>
            <div hidden={tab !== 'save'}>
              <Save {...props} close={close} />
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function GoTo({ onScreen, onStory, onJump, close }: Props & { close: () => void }) {
  const [stationId, setStationId] = useState(1)
  const [section, setSection] = useState(0)
  const [task, setTask] = useState(0)
  const [beat, setBeat] = useState(0)
  const sections = sectionsOf(stationId)
  const part = sections[section]

  const jump = (phase: DevStart['phase']) => {
    close()
    const at = phase === 'done' ? sections.length - 1 : section
    onJump(stationId, { section: at, task: phase === 'play' ? task : 0, phase })
  }

  return (
    <>
      <Group title="District">
        <Pick
          label="District"
          value={stationId}
          onChange={(id) => {
            setStationId(id)
            setSection(0)
            setTask(0)
          }}
        >
          {STATIONS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.id}. {s.name}
            </option>
          ))}
        </Pick>
        <Pick
          label="Part"
          value={section}
          onChange={(i) => {
            setSection(i)
            setTask(0)
          }}
        >
          {sections.map((s, i) => (
            <option key={s.id} value={i}>
              {i + 1}. {s.title}
            </option>
          ))}
        </Pick>
        <Pick label="Round" value={task} onChange={setTask}>
          {part.tasks.map((t, i) => (
            <option key={t.id} value={i}>
              {i + 1}. {t.kind}
            </option>
          ))}
        </Pick>
        <Row>
          <DevButton onClick={() => jump('brief')}>Briefing</DevButton>
          <DevButton onClick={() => jump('play')}>Play</DevButton>
          <DevButton onClick={() => jump('relight')}>Relight</DevButton>
        </Row>
        <Row>
          <DevButton onClick={() => jump('done')}>Results</DevButton>
          <DevButton onClick={() => jump('fail')} disabled={!part.boss && !part.surge}>
            {part.surge ? 'Out of time' : 'Out of lives'}
          </DevButton>
        </Row>
        <Note>Results of a district opened here aren’t saved.</Note>
      </Group>

      <Group title="Screen">
        <div className="grid grid-cols-3 gap-2">
          {SCREENS.map((s) => (
            <DevButton
              key={s.id}
              onClick={() => {
                close()
                onScreen(s.id)
              }}
            >
              {s.name}
            </DevButton>
          ))}
        </div>
      </Group>

      <Group title="Story">
        <Pick label="Line" value={beat} onChange={setBeat}>
          {CHAPTERS.map((chapter) => (
            <optgroup key={chapter} label={chapter}>
              {BEATS.map(
                (b, i) =>
                  b.chapter === chapter && (
                    <option key={b.id} value={i}>
                      {i + 1}. {b.text}
                    </option>
                  ),
              )}
            </optgroup>
          ))}
        </Pick>
        <Row>
          <DevButton
            onClick={() => {
              close()
              onStory(beat)
            }}
          >
            Open the story here
          </DevButton>
        </Row>
      </Group>
    </>
  )
}

function Save({
  progress,
  onLights,
  unlockAll,
  onToggleUnlock,
  level,
  onLevel,
  sound,
  onToggleSound,
  hasScan,
  onSampleScan,
  onClearScan,
  onResetAll,
  close,
}: Props & { close: () => void }) {
  const [stars, setStars] = useState(STARS_PER_PART)
  const [confirm, setConfirm] = useState(false)
  const [track, setTrack] = useState(currentTrack)
  const setAll = (on: boolean) =>
    STATIONS.forEach((s) => onLights(s.id, on ? sectionsOf(s.id).length : 0, stars))

  return (
    <>
      <Group title="Lights">
        <Note>Click a light to finish the district up to that part. These changes are saved.</Note>
        <ul>
          {STATIONS.map((s) => {
            const lit = districtLights(progress, s.id)
            return (
              <li key={s.id} className="flex items-center justify-between text-base text-white/85">
                {s.name}
                <span className="flex">
                  {sectionsOf(s.id).map((part, i) => (
                    <button
                      key={part.id}
                      type="button"
                      // The last lit one turns itself off.
                      onClick={() => onLights(s.id, lit === i + 1 ? i : i + 1, stars)}
                      aria-pressed={i < lit}
                      aria-label={`${s.name}, part ${i + 1}`}
                      title={part.title}
                      className="group grid h-9 w-9 place-items-center rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-glow"
                    >
                      <span
                        className={`h-5 w-5 rounded-full border-2 transition-colors group-hover:border-white ${
                          i < lit ? 'border-danger-500 bg-danger-500' : 'border-white/30'
                        }`}
                      />
                    </button>
                  ))}
                </span>
              </li>
            )
          })}
        </ul>
        <div className="flex items-center gap-2">
          <span className="w-28 shrink-0 text-base text-white/70">Stars per part</span>
          {Array.from({ length: STARS_PER_PART }, (_, i) => (
            <DevButton
              key={i}
              on={stars === i + 1}
              onClick={() => setStars(i + 1)}
              label={`${i + 1} stars per part`}
            >
              {i + 1}
            </DevButton>
          ))}
        </div>
        <Row>
          <DevButton onClick={() => setAll(true)}>All on</DevButton>
          <DevButton onClick={() => setAll(false)}>All off</DevButton>
          <DevButton on={unlockAll} onClick={onToggleUnlock}>
            Unlock map
          </DevButton>
        </Row>
      </Group>

      <Group title="Level">
        <Row>
          {LEVEL_ORDER.map((id) => (
            <DevButton key={id} on={level === id} onClick={() => onLevel(id)}>
              {LEVELS[id].name}
            </DevButton>
          ))}
        </Row>
      </Group>

      <Group title="Brain Scan scores">
        <Row>
          <DevButton onClick={onSampleScan}>Fill in samples</DevButton>
          <DevButton onClick={onClearScan} disabled={!hasScan}>
            Clear
          </DevButton>
        </Row>
      </Group>

      <Group title="Sound">
        <Row>
          <DevButton on={sound} onClick={() => !sound && onToggleSound()}>
            On
          </DevButton>
          <DevButton on={!sound} onClick={() => sound && onToggleSound()}>
            Off
          </DevButton>
        </Row>
      </Group>

      <Group title="Soundtrack">
        <Row>
          {(Object.keys(TRACKS) as TrackId[]).map((id) => (
            <DevButton
              key={id}
              on={track === id}
              onClick={() => {
                chooseTrack(id)
                setTrack(id)
              }}
            >
              {TRACKS[id].name}
            </DevButton>
          ))}
        </Row>
      </Group>

      <Group title="Start over">
        {confirm ? (
          <>
            <Note>This clears all progress, scores and the level on this device.</Note>
            <Row>
              <DevButton
                onClick={() => {
                  setConfirm(false)
                  close()
                  onResetAll()
                }}
              >
                Yes, clear it
              </DevButton>
              <DevButton onClick={() => setConfirm(false)}>Keep it</DevButton>
            </Row>
          </>
        ) : (
          <Row>
            <DevButton onClick={() => setConfirm(true)}>Reset to a first visit</DevButton>
          </Row>
        )}
      </Group>
    </>
  )
}
