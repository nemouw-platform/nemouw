"use client"

import * as React from "react"

/**
 * The place the map points out: the one the visitor hovers or focuses, or
 * else, while the map is on screen, each place in turn. Visitors who ask for
 * less motion get no tour, only what they point at.
 */
export function useMapTour<K extends string>(
  keys: readonly K[],
  container: React.RefObject<HTMLElement | null>,
  every = 2600
) {
  const [chosen, setChosen] = React.useState<K | null>(null)
  const [toured, setToured] = React.useState<K | null>(null)
  // Where the tour is, so it carries on from there after the visitor's turn
  const next = React.useRef(0)

  React.useEffect(() => {
    const element = container.current
    if (chosen || !element || keys.length === 0) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let timer: number | undefined
    const show = () => {
      setToured(keys[next.current % keys.length] ?? null)
      next.current += 1
    }
    const start = () => {
      if (timer !== undefined) return
      show()
      timer = window.setInterval(show, every)
    }
    const stop = () => {
      window.clearInterval(timer)
      timer = undefined
      setToured(null)
    }
    const observer = new IntersectionObserver(
      ([entry]) => (entry?.isIntersecting ? start() : stop()),
      { threshold: 0.5 }
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      stop()
    }
  }, [chosen, keys, container, every])

  return { active: chosen ?? toured, choose: setChosen }
}
