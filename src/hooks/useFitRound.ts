import { useLayoutEffect, type RefObject } from 'react'

/** From the largest. The last one always counts as fitting. */
const SCALES = [1.3, 1.25, 1.2, 1.15, 1.1, 1.05, 1]
/** Below this the page is one column that scrolls, and everything keeps its size. */
const WIDE = 1024

/** Makes a round as large as it can be without the page having to scroll. It is measured when the
    round starts (`id` changes) and when the window does, so nothing changes size during play. */
export function useFitRound(ref: RefObject<HTMLElement>, id: string) {
  useLayoutEffect(() => {
    const fit = () => {
      const el = ref.current
      const page = el?.closest('.overflow-y-auto')
      if (!el || !page) return
      const sizes = window.innerWidth < WIDE ? [1] : SCALES
      for (const scale of sizes) {
        el.style.setProperty('zoom', String(scale))
        if (page.scrollHeight <= page.clientHeight + 1) break
      }
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [ref, id])
}
