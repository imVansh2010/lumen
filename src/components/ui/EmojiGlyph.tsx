import type { CSSProperties } from 'react'

/* Emoji artwork rendered as a self-contained image.

   A text glyph is centred by its font's advance box, not by the ink you see:
   the camera sits low, the envelope sits high, and wide side bearings push
   pictures sideways. Rendering each glyph once, cropping to its visible ink and
   padding it evenly makes the picture itself dead-centre on every platform. */

const EMOJI_STACK =
  '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif'

/** Work canvas and glyph size. Large enough to stay sharp at the biggest
    specimen, small enough to generate in a frame. */
const FRAME = 512
const FONT_SIZE = 256
/** A little air around the ink so the glow and drop shadow have room. */
const CROP = 333
const OUTPUT = 320
const INK_ALPHA = 10

/** Each emoji is measured once per session and reused by every task. */
const cache = new Map<string, string | null>()

function buildEmojiImage(emoji: string): string | null {
  if (typeof document === 'undefined') return null

  const remembered = cache.get(emoji)
  if (remembered !== undefined) return remembered

  const canvas = document.createElement('canvas')
  canvas.width = FRAME
  canvas.height = FRAME
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) {
    cache.set(emoji, null)
    return null
  }

  ctx.font = `${FONT_SIZE}px ${EMOJI_STACK}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#fff'
  ctx.fillText(emoji, FRAME / 2, FRAME / 2)

  const pixels = ctx.getImageData(0, 0, FRAME, FRAME).data
  let minX = FRAME
  let minY = FRAME
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < FRAME; y += 1) {
    const row = y * FRAME * 4
    for (let x = 0; x < FRAME; x += 1) {
      if (pixels[row + x * 4 + 3] > INK_ALPHA) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    cache.set(emoji, null)
    return null
  }

  const inkWidth = maxX - minX + 1
  const inkHeight = maxY - minY + 1
  const side = Math.max(CROP, inkWidth * 1.08, inkHeight * 1.08)
  const centerX = (minX + maxX + 1) / 2
  const centerY = (minY + maxY + 1) / 2

  const out = document.createElement('canvas')
  out.width = OUTPUT
  out.height = OUTPUT
  const outCtx = out.getContext('2d')
  if (!outCtx) {
    cache.set(emoji, null)
    return null
  }

  outCtx.imageSmoothingEnabled = true
  outCtx.imageSmoothingQuality = 'high'
  outCtx.drawImage(canvas, centerX - side / 2, centerY - side / 2, side, side, 0, 0, OUTPUT, OUTPUT)

  const src = out.toDataURL('image/png')
  cache.set(emoji, src)
  return src
}

export default function EmojiGlyph({
  emoji,
  label,
  className,
  style,
}: {
  emoji: string
  /** Accessible name. Leave it out for pictures that are purely decorative. */
  label?: string
  className?: string
  style?: CSSProperties
}) {
  const src = buildEmojiImage(emoji)

  if (!src) {
    return (
      <span
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={className}
        style={{ fontFamily: EMOJI_STACK, lineHeight: 1, ...style }}
      >
        {emoji}
      </span>
    )
  }

  return <img src={src} alt={label ?? ''} draggable={false} className={className} style={style} />
}
