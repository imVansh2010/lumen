import type { ReactNode } from 'react'
import { hasTaskArt } from '../game/tasks'
import type { Task } from '../game/tasks'
import EmojiGlyph from './EmojiGlyph'

/** The shared frame: a centred hologram plate with a faint grid, a soft light
    pool and four corner brackets. Everything inside is centred both ways. */
function Plate({ children, caption }: { children: ReactNode; caption: string }) {
  return (
    <div className="mx-auto w-full max-w-md">
      <div
        className="relative flex h-[9.75rem] w-full items-center justify-center overflow-hidden rounded-2xl border border-glow/30 sm:h-[11.5rem]"
        style={{
          background:
            'radial-gradient(115% 95% at 50% 42%, rgba(156,200,255,0.2) 0%, rgba(10,24,50,0.94) 58%, rgba(4,10,24,0.99) 100%)',
          boxShadow: 'inset 0 0 48px rgba(0,0,0,0.58), inset 0 1px 0 rgba(255,255,255,0.06)',
        }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(rgba(156,200,255,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(156,200,255,0.22) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            maskImage: 'radial-gradient(circle at 50% 46%, #000 0%, transparent 72%)',
            WebkitMaskImage: 'radial-gradient(circle at 50% 46%, #000 0%, transparent 72%)',
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute h-32 w-32 rounded-full border border-glow/15 sm:h-40 sm:w-40"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute h-44 w-44 rounded-full border border-dashed border-glow/10 sm:h-52 sm:w-52"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-3 left-1/2 h-4 w-28 -translate-x-1/2 rounded-[100%] bg-glow/25 blur-lg"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-8 top-1/2 h-px bg-gradient-to-r from-transparent via-glow/20 to-transparent"
        />

        <span className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l-2 border-t-2 border-glow/60" />
        <span className="pointer-events-none absolute right-2 top-2 h-3 w-3 border-r-2 border-t-2 border-glow/60" />
        <span className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b-2 border-l-2 border-glow/60" />
        <span className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b-2 border-r-2 border-glow/60" />

        <div className="relative flex max-h-full w-full items-center justify-center px-5 py-4">
          {children}
        </div>
      </div>
      <p className="mt-2 text-center font-mono text-[0.625rem] font-medium uppercase tracking-[0.22em] text-glow/70">
        {caption}
      </p>
    </div>
  )
}

/** A real photo of the sample. The picture is the evidence, so it fills the
    frame with only a quiet vignette and the same corner brackets. */
function PhotoPlate({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <div className="mx-auto w-full max-w-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-glow/30 bg-navy-950 shadow-[inset_0_0_42px_rgba(0,0,0,0.42)]">
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover"
          draggable={false}
          loading="eager"
          decoding="async"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-navy-950/70 to-transparent"
        />
        <span className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l-2 border-t-2 border-glow/70" />
        <span className="pointer-events-none absolute right-2 top-2 h-3 w-3 border-r-2 border-t-2 border-glow/70" />
        <span className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b-2 border-l-2 border-glow/70" />
        <span className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b-2 border-r-2 border-glow/70" />
      </div>
      <p className="mt-2 text-center font-mono text-[0.625rem] font-medium uppercase tracking-[0.22em] text-glow/70">
        {caption}
      </p>
    </div>
  )
}

/** A single specimen, shown large and dead-centre on the plate. */
function Specimen({ emoji, name }: { emoji: string; name: string }) {
  return (
    <span className="relative flex items-center justify-center">
      <EmojiGlyph
        emoji={emoji}
        className="pointer-events-none absolute h-24 w-24 select-none opacity-30 blur-2xl sm:h-[7.5rem] sm:w-[7.5rem]"
      />
      <EmojiGlyph
        emoji={emoji}
        label={name}
        className="relative block h-24 w-24 select-none sm:h-[7.5rem] sm:w-[7.5rem]"
        style={{
          filter:
            'drop-shadow(0 16px 24px rgba(0,0,0,0.55)) drop-shadow(0 0 18px rgba(156,200,255,0.18))',
        }}
      />
    </span>
  )
}

export default function TaskArt({ task }: { task: Task }) {
  if (!hasTaskArt(task)) return null

  if (task.kind === 'cleanSet') {
    return (
      <Plate caption={`dataset preview · ${task.options.length} samples · unverified`}>
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {task.options.map((option) => (
            <span
              key={option.name}
              aria-hidden
              className="grid h-12 w-12 place-items-center rounded-xl border border-white/15 bg-navy-900/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:h-16 sm:w-16"
            >
              <EmojiGlyph emoji={option.emoji} className="h-10 w-10 sm:h-12 sm:w-12" />
            </span>
          ))}
        </div>
      </Plate>
    )
  }

  if (task.kind === 'predictNext') {
    return (
      <Plate caption="pattern · what comes next">
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {task.sequence.map((step, i) => (
            <span
              key={`${step}-${i}`}
              className="rounded-xl border border-glow/35 bg-navy-950/80 px-2.5 py-2 text-center font-display text-2xl leading-none text-white sm:px-3 sm:text-3xl"
            >
              {step}
            </span>
          ))}
          <span className="rounded-xl border border-dashed border-glow/60 bg-glow/10 px-2.5 py-2 text-center font-display text-2xl leading-none text-glow sm:px-3 sm:text-3xl">
            ?
          </span>
        </div>
      </Plate>
    )
  }

  const caption =
    task.kind === 'fixLabel'
      ? `sample ${task.id} · label attached`
      : task.kind === 'sortCrate'
        ? 'belt sample · tagged'
        : `sample ${task.id} · unverified`

  if ((task.kind === 'fixLabel' || task.kind === 'sortCrate') && task.image) {
    const label = task.kind === 'fixLabel' ? task.badLabel : task.label
    return <PhotoPlate src={task.image} alt={`Sample photo tagged “${label}”`} caption={caption} />
  }

  if (task.kind !== 'fixLabel' && task.kind !== 'sortCrate' && task.kind !== 'judgeClaim') {
    return null
  }

  const name =
    task.kind === 'fixLabel' ? task.badLabel : task.kind === 'sortCrate' ? task.label : task.claim

  return (
    <Plate caption={caption}>
      <Specimen emoji={task.emoji} name={name} />
    </Plate>
  )
}
