import { useLayoutEffect, type RefObject } from 'react'

/** From the largest. The last one always counts as fitting. */
const SCALES = [1.3, 1.25, 1.2, 1.15, 1.1, 1.05, 1, 0.95]
/** Below this the page is one column that scrolls, and everything keeps its size. */
const WIDE = 1024
/** The space over a round that looks centered, in rem, and how many sizes it may cost. */
const HEADROOM = 4
const GIVE_UP = 2

/** Makes a round as large as it can be without the page having to scroll. A round that would then sit
    right under the header gives up a little size to move toward the middle. It is measured when the
    round starts (`id` changes) and when the window does, so nothing changes size during play.

    It measures right away, while entrances are still playing. So nothing around the round may
    slide in, and nothing in it may use `transition-all`, which would animate its size. */
export function useFitRound(ref: RefObject<HTMLElement>, id: string) {
  useLayoutEffect(() => {
    const fit = () => {
      const el = ref.current
      const page = el?.closest('.overflow-y-auto')
      if (!el || !page) return
      if (window.innerWidth < WIDE) {
        el.style.setProperty('zoom', '1')
        return
      }
      const space = el.previousElementSibling
      const headroom = HEADROOM * parseFloat(getComputedStyle(document.documentElement).fontSize)
      let givenUp = 0
      for (const scale of SCALES) {
        el.style.setProperty('zoom', String(scale))
        if (page.scrollHeight > page.clientHeight) continue
        if (!space || space.clientHeight >= headroom) break
        // Rounds that need the room stay at full size or above.
        if (givenUp === GIVE_UP || scale <= 1) break
        givenUp++
      }
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [ref, id])
}
