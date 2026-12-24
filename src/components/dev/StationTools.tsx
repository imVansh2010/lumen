import { STARS_PER_PART } from '../../game/tasks'
import { DevButton, Group, Note, Row } from './kit'

interface Props {
  district: string
  part: string
  /** Such as "Round 2 of 5 (hotspot)", or what the screen shows between rounds. */
  where: string
  /** False when the run was opened from the dev tools. */
  saved: boolean
  playing: boolean
  solved: boolean
  /** Absent when there is no such round. */
  onPrevious?: () => void
  onSolve: () => void
  onNext: () => void
  onRestart: () => void
  onFinishPart: (stars: number) => void
  onFinishDistrict: () => void
  /** Only in a Check-In. */
  onLoseLife?: () => void
  /** Only in a timed part. */
  clock?: { paused: boolean; onPause: () => void; onAdd: () => void; onEnd: () => void }
}

/** Controls for the district that is open. StationPlayer puts them into the dev tools. */
export default function StationTools({
  district,
  part,
  where,
  saved,
  playing,
  solved,
  onPrevious,
  onSolve,
  onNext,
  onRestart,
  onFinishPart,
  onFinishDistrict,
  onLoseLife,
  clock,
}: Props) {
  const open = playing && !solved
  return (
    <>
      <Group title={district}>
        <Note>
          {part}
          <br />
          {where}
        </Note>
        <Note>
          {saved
            ? 'Results in this run are saved.'
            : 'You opened this from the dev tools, so results aren’t saved.'}
        </Note>
      </Group>
      <Group title="Round">
        <Row>
          <DevButton onClick={() => onPrevious?.()} disabled={!onPrevious}>
            Previous
          </DevButton>
          <DevButton onClick={onSolve} disabled={!open}>
            Solve
          </DevButton>
          <DevButton onClick={onNext} disabled={!playing}>
            Next
          </DevButton>
        </Row>
      </Group>
      {clock && (
        <Group title="Clock">
          <Row>
            <DevButton onClick={clock.onPause} disabled={!open} on={clock.paused}>
              Pause
            </DevButton>
            <DevButton onClick={clock.onAdd} disabled={!open}>
              Add 30 s
            </DevButton>
            <DevButton onClick={clock.onEnd} disabled={!open}>
              Run out
            </DevButton>
          </Row>
        </Group>
      )}
      {onLoseLife && (
        <Group title="Check-In">
          <Row>
            <DevButton onClick={onLoseLife} disabled={!open}>
              Lose a life
            </DevButton>
          </Row>
        </Group>
      )}
      <Group title="Finish this part">
        <Row>
          {Array.from({ length: STARS_PER_PART }, (_, i) => (
            <DevButton key={i} onClick={() => onFinishPart(i + 1)}>
              {i + 1} {i === 0 ? 'star' : 'stars'}
            </DevButton>
          ))}
        </Row>
        <Row>
          <DevButton onClick={onRestart}>Restart part</DevButton>
          <DevButton onClick={onFinishDistrict}>Finish district</DevButton>
        </Row>
      </Group>
    </>
  )
}
