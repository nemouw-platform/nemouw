"use client"

import { cn } from "@workspace/ui/lib/utils"
import { CheckIcon } from "lucide-react"

export interface Choice<T extends string> {
  value: T
  label: string
}

/**
 * Pill-shaped toggle buttons: pick one (`multiple` off: picking it again
 * unpicks it) or several
 */
export function ChoiceChips<T extends string>({
  label,
  choices,
  value,
  onChange,
  multiple = false,
}: {
  /** Names the group for screen readers */
  label: string
  choices: readonly Choice<T>[]
  value: readonly T[]
  onChange: (value: T[]) => void
  multiple?: boolean
}) {
  const toggle = (choice: T) => {
    const picked = value.includes(choice)
    if (multiple) {
      onChange(picked ? value.filter((v) => v !== choice) : [...value, choice])
    } else {
      onChange(picked ? [] : [choice])
    }
  }

  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {choices.map((choice) => {
        const picked = value.includes(choice.value)
        return (
          <button
            key={choice.value}
            type="button"
            aria-pressed={picked}
            onClick={() => toggle(choice.value)}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium ring-1 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              picked
                ? "bg-primary text-primary-foreground ring-primary"
                : "bg-card ring-foreground/15 hover:bg-muted"
            )}
          >
            {picked && <CheckIcon aria-hidden className="size-3.5" />}
            {choice.label}
          </button>
        )
      })}
    </div>
  )
}
