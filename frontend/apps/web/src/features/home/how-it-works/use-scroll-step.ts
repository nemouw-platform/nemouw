"use client"

import * as React from "react"

import { fitScale, scrollProgress, stepAt } from "./steps"

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/**
 * Whether the story pins and plays as the page scrolls, which step it shows,
 * and how much to shrink it to fit the screen (short phones). On the server,
 * before the page wakes up, and for visitors who ask for less motion, it
 * doesn't pin (the steps show one after another).
 */
export function useScrollStep(
  /** The tall part the pinned one travels through */
  section: React.RefObject<HTMLElement | null>,
  /** The part that stays put; its first child is what must fit in it */
  pinned: React.RefObject<HTMLElement | null>,
  count: number
) {
  const pins = React.useSyncExternalStore(
    subscribeToMotion,
    () => !window.matchMedia(REDUCED_MOTION).matches,
    () => false
  )
  const [active, setActive] = React.useState(0)
  const [scale, setScale] = React.useState(1)

  React.useEffect(() => {
    if (!pins) return
    let frame = 0
    const measure = () => {
      frame = 0
      if (!section.current || !pinned.current) return
      const rect = section.current.getBoundingClientRect()
      const progress = scrollProgress({
        sectionTop: rect.top,
        sectionHeight: rect.height,
        pinnedHeight: pinned.current.offsetHeight,
        pinOffset: parseFloat(getComputedStyle(pinned.current).top) || 0,
      })
      setActive(stepAt(progress, count))

      // A transform leaves offsetHeight alone: this is the unscaled height
      const content = pinned.current.firstElementChild
      if (content instanceof HTMLElement) {
        const style = getComputedStyle(pinned.current)
        const room =
          pinned.current.clientHeight -
          parseFloat(style.paddingTop) -
          parseFloat(style.paddingBottom)
        setScale(fitScale(room, content.offsetHeight))
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    schedule()
    // Also when the content changes size (fonts arriving)
    const resized = new ResizeObserver(schedule)
    const content = pinned.current?.firstElementChild
    if (content) resized.observe(content)
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      resized.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [pins, section, pinned, count])

  return { pins, active, scale }
}
