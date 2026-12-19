"use client"

import { MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@workspace/ui/components/button"

type ThemeToggleProps = {
  // Accessible name; apps pass a translated string
  label?: string
  /** e.g. a larger size for a roomier bar */
  className?: string
}

function ThemeToggle({ label = "Toggle theme", className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={label}
      className={className}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      {/* The page's theme (next-themes' class on <html>), not `dark:`: the
          button may sit in an area drawn dark, like a bar over a photo */}
      <SunIcon className="[html.dark_&]:hidden" />
      <MoonIcon className="hidden [html.dark_&]:block" />
    </Button>
  )
}

export { ThemeToggle }
