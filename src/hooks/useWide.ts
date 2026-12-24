import { useMediaQuery } from './useMediaQuery'

/** Whether there is room for things side by side. The same width at which the `lg:` classes start. */
export const useWide = () => useMediaQuery('(min-width: 1024px)')
