"use client"

import { cn } from "@workspace/ui/lib/utils"
import * as React from "react"

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true })
  return () => window.removeEventListener("scroll", onChange)
}

/**
 * Wraps the site's bar on a page that opens on a picture running under it
 * (the home page's sky). At the very top the bar has no background, so the
 * picture shows through; once the page scrolls, the usual blurred bar comes
 * back. Before the page wakes up it is taken to be at the top.
 */
export function ClearBarAtTop({ children }: { children: React.ReactNode }) {
  const atTop = React.useSyncExternalStore(
    subscribe,
    () => window.scrollY < 8,
    () => true
  )

  return (
    <div
      className={cn(
        "contents [&>header]:transition-[background-color,border-color,backdrop-filter] [&>header]:duration-300",
        atTop &&
          "[&>header]:border-transparent [&>header]:bg-transparent [&>header]:backdrop-blur-none"
      )}
    >
      {children}
    </div>
  )
}
