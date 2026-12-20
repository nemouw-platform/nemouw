"use client"

import * as React from "react"

import { pinPlacement, sceneMaxWidth, scrollProgress, stepAt } from "./steps"

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"
/** Tailwind's `lg`, where the words and the picture sit side by side */
const SIDE_BY_SIDE = "(min-width: 64rem)"

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/**
 * Whether the story pins and plays as the page scrolls, which step it shows,
 * where it pins (centered below the site's bar) and how wide its picture
 * may be to fit the screen (short phones). On the server,
 * before the page wakes up, and for visitors who ask for less motion, it
 * doesn't pin (the steps show one after another).
 */
export function useScrollStep(
  /** The tall part the pinned one travels through */
  section: React.RefObject<HTMLElement | null>,
  /** The part that stays put, as tall as its content */
  pinned: React.RefObject<HTMLElement | null>,
  /** The picture, which gives up room when it doesn't fit */
  scene: React.RefObject<HTMLElement | null>,
  count: number
) {
  const pins = React.useSyncExternalStore(
    subscribeToMotion,
    () => !window.matchMedia(REDUCED_MOTION).matches,
    () => false
  )
  const [active, setActive] = React.useState(0)
  const [sceneWidth, setSceneWidth] = React.useState<number>()
  const [pinTop, setPinTop] = React.useState<number>()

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

      if (scene.current) {
        const rem = parseFloat(
          getComputedStyle(document.documentElement).fontSize
        )
        const content = pinned.current.offsetHeight
        const { room, top } = pinPlacement({
          viewport: window.innerHeight,
          bar: 5 * rem, // the site's bar (h-20)
          margin: 1.5 * rem,
          content,
        })
        setPinTop(top)
        setSceneWidth(
          sceneMaxWidth({
            room,
            content,
            scene: scene.current.offsetHeight,
            stacked: !window.matchMedia(SIDE_BY_SIDE).matches,
          })
        )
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
  }, [pins, section, pinned, scene, count])

  return { pins, active, pinTop, sceneWidth }
}
