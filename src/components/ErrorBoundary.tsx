import { Component, type ReactNode } from 'react'

/** Shown instead of a blank page if something in the game breaks. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }

  static getDerivedStateFromError() {
    return { broken: true }
  }

  render() {
    if (!this.state.broken) return this.props.children
    return (
      <div
        role="alert"
        className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center"
      >
        <h1 className="font-display text-3xl font-extrabold text-white">Something went wrong</h1>
        <p className="max-w-md text-lg text-white/80">
          Reload the page to keep playing. Every part you finished is saved.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn btn-primary mt-2"
        >
          Reload
        </button>
      </div>
    )
  }
}
