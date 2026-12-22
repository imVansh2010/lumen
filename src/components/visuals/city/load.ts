/** The 3D city, ready to play. Its code is big, so the rest of the game doesn't wait for it. */
export const openCity = () => import('./stage').then((stage) => stage.theCity())

/** Builds the city while nothing much is happening. Browsers without 3D just skip it. */
export const warmUpCity = () => void openCity().catch(() => undefined)
