/** The story's steps, in order: their texts are Home.how.steps.<key> */
export const STEPS = ["search", "profile", "contact"] as const

export type StepKey = (typeof STEPS)[number]

/**
 * How far the pinned part has travelled through its section, from 0 (its
 * top just reached the pin) to 1 (its end is about to leave)
 */
export function scrollProgress({
  sectionTop,
  sectionHeight,
  pinnedHeight,
  pinOffset,
}: {
  /** The section's top, from the window's top (negative once passed) */
  sectionTop: number
  sectionHeight: number
  /** The pinned part's height */
  pinnedHeight: number
  /** Where it pins, from the window's top (below the site's bar) */
  pinOffset: number
}): number {
  const travel = sectionHeight - pinnedHeight
  if (travel <= 0) return 0
  return Math.min(1, Math.max(0, (pinOffset - sectionTop) / travel))
}

/** The step showing at that progress: each gets an equal share of the way */
export function stepAt(progress: number, count: number): number {
  if (count <= 0) return 0
  return Math.min(count - 1, Math.max(0, Math.floor(progress * count)))
}

/**
 * How much to shrink the pinned content so it fits its room (short phones):
 * 1 when it fits, never below `min`, where it would get too small to read
 */
export function fitScale(room: number, content: number, min = 0.6): number {
  if (room <= 0 || content <= room) return 1
  return Math.max(min, room / content)
}
