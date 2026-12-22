import { useEffect, useState } from 'react'

/** The same width at which the `lg:` classes start. */
const QUERY = '(min-width: 1024px)'

/** Whether there is room for things side by side. */
export function useWide(): boolean {
  const [wide, setWide] = useState(() => window.matchMedia(QUERY).matches)
  useEffect(() => {
    const query = window.matchMedia(QUERY)
    const onChange = () => setWide(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])
  return wide
}
