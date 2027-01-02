import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { readDevFlag, sampleScan, skipsLogin, type DevScreen, type DevStart } from './game/dev'
import { sectionCount } from './game/stations'
import { BEATS, CHAPTERS } from './story/script'
import {
  setAudioEnabled,
  setMusicScene,
  sfx,
  startMusic,
  stopMusic,
  unlockAudio,
} from './game/audio'
import {
  completeSection,
  districtOnline,
  lightArray,
  loadProgress,
  resetProgress,
  resetStation,
  saveProgress,
  setDistrictLights,
  totalLights,
  type Progress,
} from './game/progress'
import { useReducedMotion } from './hooks/useReducedMotion'
import { LEVELS, LEVEL_KEY, loadLevel, saveLevel, type Level } from './game/difficulty'
import { loadScan, saveScan, type ScanRecord, type ScanResult } from './game/scan'
import {
  AccountError,
  confirmEmail,
  currentAccount,
  googleReturn,
  rename,
  withGoogle,
  withPassword,
  type Account,
} from './cloud/account'
import { useCloudSave } from './cloud/useCloudSave'
import type { Save } from './cloud/merge'
import { STATION_IDS } from './story/districts'
import LevelPicker from './components/LevelPicker'
import BrainScan from './components/BrainScan'
import LoginScreen, { type Arrival } from './components/LoginScreen'
import TitleScreen from './components/TitleScreen'
import Stage from './components/story/Stage'
import StationMap from './components/StationMap'
import Settings from './components/Settings'
import StationPlayer from './components/station/StationPlayer'
import TotLink from './components/ui/TotLink'
import MapButtons from './components/ui/MapButtons'
import SoundButton from './components/ui/SoundButton'
import DevPanel from './components/dev/DevPanel'
import { takePortraits } from './components/visuals/city/usePortraits'
import { NO_POWER } from './components/visuals/city/shows'
import Skyline from './components/visuals/skyline/Skyline'
import LaunchSequence, { LAUNCH_MS, LAUNCH_SWAP_MS } from './components/visuals/LaunchSequence'

type Screen = 'login' | 'title' | 'story' | 'map' | 'station' | 'scan'

/** The dev tools are for working on the game. The live site is built without them. */
const DEV_TOOLS = import.meta.env.DEV || import.meta.env.VITE_DEV_TOOLS === '1'
const SOUND_KEY = 'lumen.sound'
/** Set once somebody has signed up or in on this device. */
const KNOWN_KEY = 'lumen.known'
/** How long the story takes to fade out before the districts come in. */
const STORY_OUT_MS = 400

function readBool(key: string, fallback: boolean): boolean {
  try {
    const v = localStorage.getItem(key)
    return v === null ? fallback : v === 'true'
  } catch {
    return fallback
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* storage unavailable — settings simply won't persist */
  }
}

/** A screen that scrolls, with the Tech of Tomorrow link staying put. From 1080px on, 1rem follows the
    window, and the screens leave at least 5rem free at the sides, so the link fits in the corner.
    On anything smaller it gets a row of its own. */
function Page({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex h-full w-full animate-fade-in flex-col">
      <TotLink className="z-30 mx-4 mt-3 shrink-0 self-start min-[1080px]:absolute min-[1080px]:left-4 min-[1080px]:top-4 min-[1080px]:m-0" />
      <div className="min-h-0 w-full flex-1 overflow-y-auto">{children}</div>
    </div>
  )
}

export default function App() {
  const reduced = useReducedMotion()
  const [screen, setScreen] = useState<Screen>(() =>
    DEV_TOOLS && skipsLogin() ? 'title' : 'login',
  )
  /** The signed-in player's name. */
  const [player, setPlayer] = useState('')
  const [known, setKnown] = useState(() => readBool(KNOWN_KEY, false))
  /** The hello plays when the site opens, not after signing out. */
  const [greeted, setGreeted] = useState(
    // Coming back from Google is not opening the site again.
    googleReturn !== null,
  )
  /** Signing out must not sign straight back in. */
  const [signedOut, setSignedOut] = useState(false)
  const [echoFrom, setEchoFrom] = useState<DOMRect | null>(null)
  /** What the city behind the login page, title and map looked like before it changed. */
  const [cityBefore, setCityBefore] = useState<number[]>()
  const [launching, setLaunching] = useState(false)
  const launchTimers = useRef<number[]>([])
  /** The story is fading out, on its way to the districts. */
  const [storyLeaving, setStoryLeaving] = useState(false)
  const leaveTimer = useRef(0)
  const [beatIndex, setBeatIndex] = useState(0)
  const [stationId, setStationId] = useState(1)
  const [progress, setProgress] = useState<Progress>(loadProgress)
  const [sound, setSound] = useState(() => readBool(SOUND_KEY, true))
  const [level, setLevel] = useState<Level | null>(loadLevel)
  const [pickingLevel, setPickingLevel] = useState(false)
  const [settings, setSettings] = useState(false)
  const [scan, setScan] = useState<ScanRecord>(loadScan)
  const [scanMode, setScanMode] = useState<'pre' | 'post'>('pre')
  // Dev tools (see game/dev.ts)
  const [dev] = useState(() => DEV_TOOLS && readDevFlag())
  const [devUnlock, setDevUnlock] = useState(false)
  const [devStart, setDevStart] = useState<DevStart | null>(null)
  const [devSlot, setDevSlot] = useState<HTMLElement | null>(null)
  /** Goes up with every dev jump, so the same screen can be opened again from its start. */
  const [jumpKey, setJumpKey] = useState(0)

  useEffect(() => {
    setAudioEnabled(sound)
    write(SOUND_KEY, String(sound))
    if (sound) startMusic()
    else stopMusic()
  }, [sound])

  // Browsers only allow audio after a real gesture, so unlock on every one. A phone
  // can also stop the audio later, such as for a call.
  useEffect(() => {
    // On a touch screen that is the finger going up, not down.
    // `capture` runs it before the button's own handler, so the first press already has its sound.
    window.addEventListener('pointerup', unlockAudio, { capture: true })
    window.addEventListener('keydown', unlockAudio, { capture: true })
    return () => {
      window.removeEventListener('pointerup', unlockAudio, { capture: true })
      window.removeEventListener('keydown', unlockAudio, { capture: true })
    }
  }, [])

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  useEffect(() => {
    saveScan(scan)
  }, [scan])

  const applySave = useCallback((save: Save) => {
    setProgress(save.progress)
    setLevel(save.level)
    setScan(save.scan)
  }, [])
  const {
    open: openSave,
    close: closeSave,
    remove: removeAccount,
    settled,
    finishClosing,
  } = useCloudSave({ progress, level, scan }, applySave)

  /** Opens an account's save, and says where its player should go. */
  const arrive = useCallback(
    async (account: Account): Promise<Arrival> => {
      const { save, created } = await openSave(account)
      const fresh = Object.values(save.progress.done).every((parts) => !parts)
      return { name: account.name, start: fresh, created }
    },
    [openSave],
  )

  const signIn = useCallback(
    async (email: string, password: string, newName?: string) => {
      await settled()
      const account = await withPassword(email, password, newName)
      return account && arrive(account)
    },
    [arrive, settled],
  )

  const confirm = useCallback(
    async (email: string, code: string, password: string, newName?: string) =>
      arrive(await confirmEmail(email, code, password, newName)),
    [arrive],
  )

  const resume = useCallback(async () => {
    await finishClosing()
    const account = await currentAccount()
    if (account) return arrive(account)
    if (googleReturn && googleReturn !== 'cancelled')
      throw new AccountError('google', 'Google sign-in didn’t work. Try again.')
    return null
  }, [arrive, finishClosing])

  const toGoogle = useCallback(async () => {
    await settled()
    await withGoogle()
  }, [settled])

  const beat = BEATS[beatIndex]
  useEffect(() => {
    setMusicScene(screen === 'story' && beat.visual === 'blackout' ? 'dark' : 'calm')
  }, [screen, beat.visual])

  const chapterIndex = CHAPTERS.indexOf(beat.chapter)
  const isLast = beatIndex === BEATS.length - 1

  const stopLaunch = useCallback(() => {
    launchTimers.current.forEach((t) => window.clearTimeout(t))
    launchTimers.current = []
    setLaunching(false)
  }, [])

  /* Title to story in one move: the camera dives into a cloud bank, the screens
     swap while the clouds cover everything, and they part on the story's city.
     The overlay lives here because it has to outlast the title screen. */
  const play = useCallback(() => {
    if (launchTimers.current.length > 0) return
    setBeatIndex(0)
    if (reduced) {
      sfx.click()
      setScreen('story')
      return
    }
    sfx.launch()
    setLaunching(true)
    launchTimers.current = [
      window.setTimeout(() => setScreen('story'), LAUNCH_SWAP_MS),
      window.setTimeout(stopLaunch, LAUNCH_MS),
    ]
  }, [reduced, stopLaunch])

  const stopLeaving = useCallback(() => {
    window.clearTimeout(leaveTimer.current)
    leaveTimer.current = 0
    setStoryLeaving(false)
  }, [])

  /** To the districts, from the title or the story. The title shares its city with them, so it
      can go at once. The story fades out first. */
  const leaveStory = useCallback(() => {
    if (leaveTimer.current) return
    sfx.click()
    // From the story the clouds may still be parting. They finish on their own.
    if (screen !== 'story') stopLaunch()
    const arrive = () => {
      stopLeaving()
      setCityBefore(NO_POWER)
      setScreen('map')
    }
    if (screen !== 'story' || reduced) {
      arrive()
      return
    }
    setStoryLeaving(true)
    leaveTimer.current = window.setTimeout(arrive, STORY_OUT_MS)
  }, [reduced, screen, stopLaunch, stopLeaving])

  // Takes the pictures on the district cards while the story fades out or a level is picked, so
  // they don't pop in later.
  const cardsSoon = storyLeaving || (screen === 'map' && !level)
  useEffect(() => {
    if (cardsSoon) return takePortraits(lightArray(progress))
  }, [cardsSoon, progress])

  const next = useCallback(() => {
    if (leaveTimer.current) return
    if (isLast) {
      leaveStory()
      return
    }
    sfx.click()
    // Clamp inside the updater: a held key or a flurry of taps all fire before
    // React re-renders, so an unclamped `i + 1` can run past the end of BEATS —
    // and leave `beat` undefined, which white-screens the whole stage.
    setBeatIndex((i) => Math.min(i + 1, BEATS.length - 1))
  }, [isLast, leaveStory])

  const back = useCallback(() => {
    if (leaveTimer.current) return
    sfx.click()
    setBeatIndex((i) => Math.max(0, i - 1))
  }, [])

  /** New players start at the title. Returning ones go straight to their stations. */
  const enter = useCallback((name: string, isNew: boolean, echo: DOMRect) => {
    setPlayer(name)
    setKnown(true)
    write(KNOWN_KEY, 'true')
    setEchoFrom(echo)
    setCityBefore(NO_POWER)
    setScreen(isNew ? 'title' : 'map')
  }, [])

  const closeSettings = useCallback(() => setSettings(false), [])

  const toLogin = useCallback(() => {
    sfx.map()
    stopLaunch()
    setSettings(false)
    setPlayer('')
    setGreeted(true)
    setSignedOut(true)
    setCityBefore(screen === 'map' ? lightArray(progress) : NO_POWER)
    setScreen('login')
  }, [progress, screen, stopLaunch])

  const signOut = useCallback(() => {
    toLogin()
    closeSave()
  }, [closeSave, toLogin])

  const deleteAccount = useCallback(async () => {
    await removeAccount()
    setKnown(false)
    try {
      localStorage.removeItem(KNOWN_KEY)
    } catch {
      /* storage unavailable, so nothing was saved */
    }
    toLogin()
  }, [removeAccount, toLogin])

  const openStation = useCallback((id: number) => {
    sfx.click()
    setDevStart(null)
    setStationId(id)
    setScreen('station')
  }, [])

  const devOpen = (to: Screen) => {
    stopLaunch()
    stopLeaving()
    setPickingLevel(false)
    setJumpKey((k) => k + 1)
    setCityBefore(to === 'map' ? undefined : NO_POWER)
    setScreen(to)
  }

  const devJump = (id: number, start: DevStart) => {
    setDevStart(start)
    setStationId(id)
    devOpen('station')
  }

  const devScreen = (to: DevScreen) => {
    if (to === 'finale') {
      const last = STATION_IDS[STATION_IDS.length - 1]
      devJump(last, { section: sectionCount(last) - 1, task: 0, phase: 'done' })
    } else if (to === 'scan-pre' || to === 'scan-post') {
      setScanMode(to === 'scan-pre' ? 'pre' : 'post')
      devOpen('scan')
    } else if (to === 'welcome' || to === 'login') {
      setPlayer('')
      setGreeted(to === 'login')
      setSignedOut(false)
      devOpen('login')
    } else {
      setEchoFrom(null)
      devOpen(to)
    }
  }

  /** Back to how the game looks to somebody who has never opened it. The sound setting stays. */
  const devResetAll = () => {
    setProgress(resetProgress)
    setScan({})
    setLevel(null)
    setKnown(false)
    setDevUnlock(false)
    try {
      localStorage.removeItem(LEVEL_KEY)
      localStorage.removeItem(KNOWN_KEY)
    } catch {
      /* storage unavailable, so nothing was saved */
    }
    devScreen('welcome')
  }

  const handleSectionComplete = useCallback((id: number, sectionIndex: number, stars: number) => {
    setProgress((p) => completeSection(p, id, sectionIndex, stars))
  }, [])

  /** The one way back to the station picker, with its own soft cue. */
  const backToMap = useCallback(() => {
    sfx.map()
    setCityBefore(undefined)
    setScreen('map')
  }, [])

  const replay = useCallback(() => {
    sfx.click()
    setBeatIndex(0)
    setScreen('story')
  }, [])

  /** Takes the lights and stars from one station, or from all of them. */
  const resetStations = useCallback((id?: number) => {
    sfx.click()
    setProgress((p) => (id ? resetStation(p, id) : resetProgress(p)))
  }, [])

  const chooseLevel = useCallback((l: Level) => {
    sfx.chime()
    setLevel(l)
    saveLevel(l)
    setPickingLevel(false)
  }, [])

  const openScan = useCallback((mode: 'pre' | 'post') => {
    sfx.click()
    setScanMode(mode)
    setScreen('scan')
  }, [])

  const finishScan = useCallback(
    (result: ScanResult) => {
      setScan((r) => ({ ...r, [scanMode]: result }))
    },
    [scanMode],
  )

  const leaveScan = useCallback(() => {
    // Leaving the first scan without taking it counts as skipping it, so the
    // map stops offering it up front.
    if (scanMode === 'pre') {
      setScan((r) => (r.pre ? r : { ...r, skippedPre: true }))
    }
    sfx.map()
    setCityBefore(undefined)
    setScreen('map')
  }, [scanMode])

  const allOnline = STATION_IDS.every((id) => districtOnline(progress, id))

  const toggleSound = useCallback(() => {
    sfx.click()
    setSound((s) => !s)
  }, [])

  return (
    <div className="relative h-[100dvh] max-h-screen w-full overflow-hidden bg-gradient-to-b from-navy-800 to-navy-950">
      {(screen === 'login' || screen === 'title' || screen === 'map') && (
        /* One city for these three, so it stays put when they change. It is dark until
           the map, where every finished part of a station keeps a piece of it lit. */
        <div
          className="pointer-events-none absolute inset-0"
          style={{ animation: 'appear 0.6s ease-out' }}
          aria-hidden
        >
          <div
            className="absolute inset-0"
            style={
              launching && screen === 'title'
                ? { animation: 'launch-zoom 1s ease-in both' }
                : undefined
            }
          >
            <Skyline
              lights={screen === 'map' ? lightArray(progress) : NO_POWER}
              before={cityBefore}
              at={screen === 'map' ? (d) => 0.1 + d * 0.12 : undefined}
              still={reduced}
            />
          </div>
          {/* Always here, so it only fades when the city was already on screen. Coming from
              anywhere else, the city must not show without it first. */}
          <div
            className={`absolute inset-0 bg-gradient-to-b from-navy-950/90 to-navy-950/80 transition-opacity duration-[900ms] ease-out ${
              screen === 'map' ? '' : 'opacity-0'
            }`}
          />
        </div>
      )}

      {screen === 'login' && (
        <LoginScreen
          key={jumpKey}
          greet={!greeted}
          returning={known || totalLights(progress) > 0}
          onSignIn={signIn}
          onConfirm={confirm}
          onGoogle={toGoogle}
          fromGoogle={googleReturn === 'signedIn' && !signedOut}
          onName={rename}
          onLeave={closeSave}
          resume={signedOut ? undefined : resume}
          onEnter={enter}
          sound={sound}
          onToggleSound={toggleSound}
        />
      )}

      {screen === 'title' && (
        <TitleScreen
          key={jumpKey}
          onPlay={play}
          launching={launching}
          onSkipToStations={leaveStory}
          echoFrom={echoFrom}
          sound={sound}
          onToggleSound={toggleSound}
        />
      )}

      {screen === 'story' && (
        <div
          className="relative h-full w-full"
          style={
            storyLeaving ? { animation: `vanish ${STORY_OUT_MS}ms ease-in forwards` } : undefined
          }
        >
          <Stage
            player={player}
            beat={beat}
            chapterIndex={chapterIndex}
            chapterCount={CHAPTERS.length}
            isLast={isLast}
            isFirst={beatIndex === 0}
            onNext={next}
            onBack={back}
            onSkip={leaveStory}
            sound={sound}
            onToggleSound={toggleSound}
            reduced={reduced}
            arriving={launching || storyLeaving}
          />
          {/* Takes the clicks, so nothing under it can be pressed on the way out. */}
          {storyLeaving && <div className="absolute inset-0 z-50" />}
        </div>
      )}

      {/* The first visit picks a level before the districts come in. */}
      {screen === 'map' && level && (
        <Page>
          <StationMap
            progress={progress}
            scan={scan}
            allOnline={allOnline}
            onOpenScan={openScan}
            onOpenStation={openStation}
            onReplayIntro={replay}
            unlockAll={devUnlock}
          />
        </Page>
      )}

      {screen === 'map' && level && (
        <MapButtons
          level={LEVELS[level]}
          onChangeLevel={() => setPickingLevel(true)}
          onSettings={() => setSettings(true)}
        />
      )}

      {/* Outside the map, which scrolls and would take it along. */}
      {screen === 'map' && (level === null || pickingLevel) && (
        <LevelPicker
          current={level}
          onPick={chooseLevel}
          onClose={level ? () => setPickingLevel(false) : undefined}
        />
      )}

      {screen === 'map' && settings && (
        <Settings
          name={player}
          progress={progress}
          onRename={async (name) => {
            await rename(name)
            setPlayer(name)
          }}
          onResetStation={resetStations}
          onSignOut={signOut}
          onDelete={deleteAccount}
          onClose={closeSettings}
        />
      )}

      {/* The other screens have it in their own top bar. Here it stays over everything, so it also
          works during a light-up and while a window is open. */}
      {(screen === 'map' || screen === 'station' || screen === 'scan') && (
        <SoundButton
          sound={sound}
          onToggle={toggleSound}
          className="absolute right-4 top-3 z-[60] min-[1080px]:top-4"
        />
      )}

      {screen === 'scan' && (
        <Page>
          <BrainScan
            key={jumpKey}
            mode={scanMode}
            record={scan}
            onFinish={finishScan}
            onExit={leaveScan}
          />
        </Page>
      )}

      {screen === 'station' && (
        <Page>
          <StationPlayer
            key={`${stationId}-${jumpKey}`}
            player={player}
            stationId={stationId}
            progress={progress}
            level={LEVELS[level ?? 'pro']}
            onBack={backToMap}
            onSectionComplete={handleSectionComplete}
            start={devStart ?? undefined}
            toolsSlot={devSlot}
          />
        </Page>
      )}

      {(screen === 'login' || screen === 'title' || screen === 'story') && (
        <TotLink named className="absolute left-4 top-4 z-30 sm:left-6 sm:top-6" />
      )}

      {launching && <LaunchSequence />}

      {DEV_TOOLS && dev && (
        <DevPanel
          raised={screen === 'story'}
          inStation={screen === 'station'}
          onSlot={setDevSlot}
          onScreen={devScreen}
          onStory={(beat) => {
            setBeatIndex(beat)
            devOpen('story')
          }}
          onJump={devJump}
          progress={progress}
          onLights={(id, lights, stars) =>
            setProgress((p) => setDistrictLights(p, id, lights, stars))
          }
          unlockAll={devUnlock}
          onToggleUnlock={() => setDevUnlock((u) => !u)}
          level={level}
          onLevel={chooseLevel}
          sound={sound}
          onToggleSound={toggleSound}
          hasScan={Boolean(scan.pre || scan.post)}
          onSampleScan={() => setScan(sampleScan())}
          onClearScan={() => setScan({})}
          onResetAll={devResetAll}
        />
      )}
    </div>
  )
}
