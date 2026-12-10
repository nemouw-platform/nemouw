"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"

/**
 * Narrows a list to one choice, or shows everything (value ""): a list's
 * filter beside its search, e.g. one syndicate's specialists
 */
export function FilterSelect({
  options,
  value,
  onChange,
  allLabel,
  label,
}: {
  options: readonly { value: string; label: string }[]
  /** "" for everything */
  value: string
  onChange: (value: string) => void
  /** The choice that shows everything, e.g. "All syndicates" */
  allLabel: string
  /** For screen readers: what is filtered */
  label: string
}) {
  // Base UI uses null for "no value": everything
  const items = [{ value: null, label: allLabel }, ...options]

  return (
    <Select
      items={items}
      value={value || null}
      onValueChange={(next) => onChange(next ?? "")}
    >
      <SelectTrigger aria-label={label} className="h-9 w-full bg-card sm:w-60">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value ?? ""} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
