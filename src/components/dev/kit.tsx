import type { ReactNode } from 'react'

/* The small pieces the dev tools are built from. */

export function DevButton({
  children,
  onClick,
  disabled,
  on,
  label,
}: {
  children: ReactNode
  onClick: () => void
  disabled?: boolean
  /** For switches and choices: whether this one is active. */
  on?: boolean
  label?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={on}
      aria-label={label}
      className={`min-h-[2.5rem] flex-1 whitespace-nowrap rounded-xl border px-3 py-1.5 text-base font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-glow disabled:cursor-not-allowed disabled:opacity-35 ${
        on
          ? 'border-white bg-white text-navy-950'
          : 'border-white/15 bg-navy-700 text-white enabled:hover:border-white/50 enabled:hover:bg-navy-600'
      }`}
    >
      {children}
    </button>
  )
}

export function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap gap-2">{children}</div>
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2 border-t border-white/10 py-4 first:border-t-0 first:pt-0">
      <h3 className="text-base font-bold text-white">{title}</h3>
      {children}
    </section>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="text-base leading-snug text-white/60">{children}</p>
}

export function Pick({
  label,
  value,
  onChange,
  children,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  children: ReactNode
}) {
  return (
    <label className="flex items-center gap-3 text-base text-white/70">
      <span className="w-16 shrink-0">{label}</span>
      <select
        className="h-10 min-w-0 flex-1 rounded-xl border border-white/15 bg-navy-950 px-2 text-base text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-glow"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      >
        {children}
      </select>
    </label>
  )
}
