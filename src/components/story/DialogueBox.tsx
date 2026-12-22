import type { Speaker } from '../../story/types'

interface Props {
  speaker: Speaker
  text: string
  /** The part of `text` typed so far. */
  shown: string
  done: boolean
  glitchy: boolean
  /** The line belongs to the player, which gets a brighter outline. */
  trainer: boolean
}

export default function DialogueBox({ speaker, text, shown, done, glitchy, trainer }: Props) {
  return (
    <div className={`dialogue-box ${trainer ? 'dialogue-box--trainer' : ''}`}>
      <p className={`dialogue-speaker font-display font-bold ${speaker.accent}`}>{speaker.name}</p>

      <p className="dialogue-line font-body leading-snug text-white">
        <span
          className={glitchy ? 'glitch-text' : undefined}
          data-text={glitchy ? shown : undefined}
        >
          {shown}
          {!done && <span className="typewriter-caret" aria-hidden />}
          {/* The rest of the line is already laid out, so the box is its final
              size from the first letter and words never jump to the next row. */}
          <span className="invisible" aria-hidden>
            {text.slice(shown.length)}
          </span>
        </span>
      </p>
    </div>
  )
}
