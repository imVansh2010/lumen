/* What an address that doesn't exist shows. Vercel sends 404.html for those by itself. It can come up
   at any depth, such as /a/b, so every link here starts with a slash. */

import Skyline from '../components/visuals/skyline/Skyline'
import EchoOrb from '../components/visuals/EchoOrb'
import TotLink from '../components/ui/TotLink'
import { IconArrow } from '../components/ui/icons'

/** The whole city is dark. */
const DARK = [0, 0, 0, 0, 0, 0]

export default function NotFoundPage() {
  return (
    <div className="relative h-full overflow-hidden">
      <div className="absolute inset-0" aria-hidden>
        <Skyline lights={DARK} still />
      </div>
      <div className="absolute inset-0 bg-navy-950/55" />
      <div className="relative flex h-full flex-col overflow-y-auto">
        <TotLink named className="ml-4 mt-4 shrink-0 self-start" />
        <main className="m-auto flex flex-col items-center px-6 pb-16 pt-6 text-center">
          <div aria-hidden>
            <EchoOrb size="11rem" />
          </div>
          <h1 className="mt-10 font-display text-4xl font-extrabold text-white sm:text-5xl">
            Page not found
          </h1>
          <p className="mt-4 max-w-md text-xl text-white/80">
            There’s nothing at this address. Check the link for typos, or go back to the game.
          </p>
          <a href="/" className="btn btn-primary mt-8 px-8 py-4 text-xl">
            Back to Lumen <IconArrow className="h-6 w-6" />
          </a>
        </main>
      </div>
    </div>
  )
}
