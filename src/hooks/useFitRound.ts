import { useLayoutEffect, type RefObject } from 'react'

/** From the largest. The last one always counts as fitting. */
const SCALES = [1.3, 1.25, 1.2, 1.15, 1.1, 1.05, 1, 0.95]
/** Below this the page is one column that scrolls, and everything keeps its size. */
const WIDE = 1024
/** The least, in rem, that the space marked "half" over a round may be for the screen to look evenly
    spaced (it is 3.5 when there is room), and how many sizes a round may give up to get there. */
const ROOM = 2.75
const GIVE_UP = 3

/** Makes a round as large as it can be without the page having to scroll. A round that would then fill the
    margins around it gives up some size to keep them. It is measured when the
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
      const half = el.previousElementSibling?.previousElementSibling
      const room = ROOM * parseFloat(getComputedStyle(document.documentElement).fontSize)
      let givenUp = 0
      for (const scale of SCALES) {
        el.style.setProperty('zoom', String(scale))
        if (page.scrollHeight > page.clientHeight) continue
        if (!half || half.clientHeight >= room) break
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
