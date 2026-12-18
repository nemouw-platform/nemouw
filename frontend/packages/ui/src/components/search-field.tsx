"use client"

import { cn } from "cn"
import { SearchIcon } from "lucide-react"

import { Input } from "@workspace/ui/components/input"

/**
 * A search box with its icon. Filters as the user types (`onChange`), or
 * on Enter too when the search goes to the server (`onSubmit`).
 */
export function SearchField({
  value,
  onChange,
  onSubmit,
  placeholder,
  label,
  className,
}: {
  value: string
  onChange: (value: string) => void
  onSubmit?: () => void
  placeholder: string
  /** For screen readers: what is searched */
  label: string
  /** Classes for the box's width, e.g. "sm:w-72" */
  className?: string
}) {
  return (
    <form
      role="search"
      className={cn("relative w-full", className)}
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit?.()
      }}
    >
      <SearchIcon
        aria-hidden
        className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="h-9 bg-card ps-9"
      />
    </form>
  )
}
