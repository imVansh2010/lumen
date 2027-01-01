import { LEVEL_ORDER, type LevelRules } from '../../game/difficulty'
import { IconSettings } from './icons'
import { CORNER_BUTTON, CORNER_QUIET } from './SoundButton'

interface Props {
  level: LevelRules
  onChangeLevel: () => void
  onSettings: () => void
}

/** One bar for each level, filled up to the one being played. */
function LevelBars({ level }: { level: LevelRules }) {
  const at = LEVEL_ORDER.indexOf(level.id)
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="currentColor">
      {LEVEL_ORDER.map((id, i) => (
        <rect
          key={id}
          x={3.5 + i * 6.25}
          y={14 - i * 4.5}
          width="4.5"
          height={6 + i * 4.5}
          rx="1"
          opacity={i <= at ? 1 : 0.3}
        />
      ))}
    </svg>
  )
}

/** The level and the settings, next to the sound button in the map's top right corner. */
export default function MapButtons({ level, onChangeLevel, onSettings }: Props) {
  const button = `${CORNER_BUTTON} ${CORNER_QUIET} gap-2 whitespace-nowrap px-3 text-sm`
  return (
    <div className="absolute right-[3.75rem] top-3 z-30 flex gap-2 min-[1080px]:top-4">
      <button
        type="button"
        onClick={onChangeLevel}
        aria-label={`Level: ${level.name}. Change it`}
        title="Change your level"
        className={button}
      >
        <LevelBars level={level} /> {level.name}
      </button>
      <button type="button" onClick={onSettings} aria-label="Settings" className={button}>
        <IconSettings className="h-5 w-5" /> <span className="hidden sm:inline">Settings</span>
      </button>
    </div>
  )
}
