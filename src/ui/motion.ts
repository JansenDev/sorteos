export const reducedMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches

export const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

export const coarsePointer = (): boolean => matchMedia('(pointer: coarse)').matches
