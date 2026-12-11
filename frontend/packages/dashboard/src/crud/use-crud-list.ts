"use client"

import { useLoad } from "@workspace/ui/hooks/use-load"
import * as React from "react"

/**
 * A list loaded once and kept in step with what the screen changes (an
 * item added, saved or removed) without loading it again. `retry` loads
 * it again, e.g. when one change touches several items.
 */
export function useCrudList<T>(
  load: (signal: AbortSignal) => Promise<T[]>,
  getKey: (item: T) => string,
  /** The order to show them in; the backend's otherwise */
  compare?: (a: T, b: T) => number
) {
  const [items, setItems] = React.useState<T[] | null>(null)
  const sorted = React.useCallback(
    (list: T[]) => (compare ? [...list].sort(compare) : list),
    [compare]
  )
  const result = useLoad(load, { onSuccess: (list) => setItems(sorted(list)) })

  const saved = React.useCallback(
    (item: T) =>
      setItems((current) => {
        if (!current) return current
        const key = getKey(item)
        const exists = current.some((other) => getKey(other) === key)
        return sorted(
          exists
            ? current.map((other) => (getKey(other) === key ? item : other))
            : [...current, item]
        )
      }),
    [getKey, sorted]
  )
  const removed = React.useCallback(
    (key: string) =>
      setItems(
        (current) => current && current.filter((other) => getKey(other) !== key)
      ),
    [getKey]
  )

  return { ...result, items, saved, removed }
}
