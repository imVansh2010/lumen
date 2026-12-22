interface Action {
  label: string
  onClick: () => void
}

/** A row of skip buttons for whoever is testing the game. Players never see it. */
export default function TestBar({ actions }: { actions: Action[] }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
      <span className="text-white/50">Testing:</span>
      {actions.map((a) => (
        <button
          key={a.label}
          type="button"
          onClick={a.onClick}
          className="rounded-lg border border-dashed border-glow/50 px-3 py-1 font-semibold text-glow transition-colors hover:border-white hover:text-white"
        >
          {a.label}
        </button>
      ))}
    </div>
  )
}
