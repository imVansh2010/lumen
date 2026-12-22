import { useState } from 'react'
import { STATIONS } from '../story/districts'
import { sectionsOf } from '../game/stations'
import type { DevStart } from '../game/dev'

interface Props {
  unlockAll: boolean
  onToggleUnlock: () => void
  onJump: (stationId: number, start: DevStart) => void
  onMarkDone: (stationId: number) => void
  onFinale: () => void
  onLogin: () => void
  onReset: () => void
}

const field =
  'w-full rounded-lg border border-white/20 bg-navy-950 px-2 py-1.5 font-mono text-xs text-white'
const small =
  'rounded-lg border border-white/20 bg-navy-800 px-2.5 py-1.5 font-mono text-[0.6875rem] uppercase tracking-wider text-white hover:border-glow hover:text-glow'

/** Floating test panel. Only mounted when the test tools are on (see game/dev.ts). */
export default function DevPanel({
  unlockAll,
  onToggleUnlock,
  onJump,
  onMarkDone,
  onFinale,
  onLogin,
  onReset,
}: Props) {
  const [open, setOpen] = useState(false)
  const [stationId, setStationId] = useState(1)
  const [section, setSection] = useState(0)
  const [task, setTask] = useState(0)

  const sections = sectionsOf(stationId)
  const tasks = sections[section]?.tasks ?? []

  const jump = (phase: DevStart['phase']) => {
    setOpen(false)
    const at = phase === 'done' ? sections.length - 1 : section
    onJump(stationId, { section: at, task: phase === 'play' ? task : 0, phase })
  }

  return (
    <div className="fixed bottom-3 left-3 z-[100] font-sans">
      {open ? (
        <div className="w-[19rem] rounded-2xl border-2 border-glow/50 bg-navy-900/95 p-3 text-left shadow-2xl">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-glow">
              Test tools
            </span>
            <button type="button" onClick={() => setOpen(false)} className={small}>
              Close
            </button>
          </div>

          <label className="block font-mono text-[0.625rem] uppercase tracking-wider text-white/60">
            District
            <select
              className={field}
              value={stationId}
              onChange={(e) => {
                setStationId(Number(e.target.value))
                setSection(0)
                setTask(0)
              }}
            >
              {STATIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id}. {s.name}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-2 block font-mono text-[0.625rem] uppercase tracking-wider text-white/60">
            Part
            <select
              className={field}
              value={section}
              onChange={(e) => {
                setSection(Number(e.target.value))
                setTask(0)
              }}
            >
              {sections.map((s, i) => (
                <option key={s.id} value={i}>
                  {i + 1}. {s.title} ({s.difficulty})
                </option>
              ))}
            </select>
          </label>

          <label className="mt-2 block font-mono text-[0.625rem] uppercase tracking-wider text-white/60">
            Round
            <select
              className={field}
              value={task}
              onChange={(e) => setTask(Number(e.target.value))}
            >
              {tasks.map((t, i) => (
                <option key={t.id} value={i}>
                  {i + 1}. {t.kind}
                </option>
              ))}
            </select>
          </label>

          <div className="mt-3 grid grid-cols-3 gap-1.5">
            <button type="button" className={small} onClick={() => jump('play')}>
              Play
            </button>
            <button type="button" className={small} onClick={() => jump('relight')}>
              Relight
            </button>
            <button type="button" className={small} onClick={() => jump('done')}>
              Results
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-white/10 pt-3">
            <button type="button" className={small} onClick={onToggleUnlock}>
              {unlockAll ? 'Relock map' : 'Unlock all'}
            </button>
            <button type="button" className={small} onClick={() => onMarkDone(stationId)}>
              Finish district
            </button>
            <button
              type="button"
              className={small}
              onClick={() => {
                setOpen(false)
                onFinale()
              }}
            >
              City finale
            </button>
            <button
              type="button"
              className={small}
              onClick={() => {
                setOpen(false)
                onLogin()
              }}
            >
              Login page
            </button>
            <button type="button" className={`${small} col-span-2`} onClick={onReset}>
              Wipe save
            </button>
          </div>
          <p className="mt-2 text-[0.6875rem] leading-snug text-white/50">
            Parts you play after a jump are not saved. &quot;Finish district&quot;, &quot;Skip
            station&quot; and &quot;Wipe save&quot; change the save. Turn this off with ?dev=0.
          </p>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-full border-2 border-glow/60 bg-navy-900/90 px-3 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-glow shadow-lg"
        >
          Dev
        </button>
      )}
    </div>
  )
}
