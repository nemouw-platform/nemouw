"use client"

import { cn } from "@workspace/ui/lib/utils"
import * as React from "react"

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true })
  return () => window.removeEventListener("scroll", onChange)
}

/**
 * Wraps the site's bar on a page that opens on a dark photo (the home
 * page's hero, shaded at its top). At the very top the bar has no
 * background and is drawn in the dark theme, so its text reads light on
 * the photo in both themes; once the page scrolls, the usual blurred bar
 * comes back. Before the page wakes up it is taken to be at the top.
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
        // text-foreground: what the bar's pieces inherit, in the dark theme
        atTop &&
          "dark text-foreground [&>header]:border-transparent [&>header]:bg-transparent [&>header]:backdrop-blur-none"
      )}
    >
      {children}
    </div>
  )
}
