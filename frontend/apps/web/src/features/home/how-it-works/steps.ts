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
 * Where the pinned part sticks, and the height it has to fit in: centered
 * in the screen below the site's bar, `margin` from both at least. The part
 * is only as tall as its content, so the section starts and ends with it.
 */
export function pinPlacement({
  viewport,
  bar,
  margin,
  content,
}: {
  /** The window's height */
  viewport: number
  /** The site's bar, which the part pins below */
  bar: number
  margin: number
  /** The pinned part's height */
  content: number
}): { room: number; top: number } {
  const room = viewport - bar - 2 * margin
  return { room, top: bar + margin + Math.max(0, (room - content) / 2) }
}

/**
 * How wide the picture may be so the pinned content fits its room (short
 * phones), in px. The words keep their size and width; only the picture,
 * 6 wide for 5 tall, gives up height. Stacked (below the words), it gets the
 * room the words leave; side by side, the whole room. Never under
 * `minHeight` tall. Measured with the picture at any size, the answer is
 * the same: what the words take doesn't depend on it.
 */
export function sceneMaxWidth({
  room,
  content,
  scene,
  stacked,
  ratio = 6 / 5,
  minHeight = 140,
}: {
  /** The height the pinned content has */
  room: number
  /** The pinned content's height as laid out now */
  content: number
  /** The picture's height as laid out now */
  scene: number
  /** Whether the picture sits below the words (phones) */
  stacked: boolean
  ratio?: number
  minHeight?: number
}): number {
  const height = stacked ? room - (content - scene) : room
  return Math.max(minHeight, height) * ratio
}
