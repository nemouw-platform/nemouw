"use client"

import type { SyndicateSummary } from "@workspace/api"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { useTranslations } from "next-intl"

/** Narrows the specialists to one syndicate's; "" for every syndicate */
export function SyndicateFilter({
  syndicates,
  value,
  onChange,
}: {
  syndicates: readonly SyndicateSummary[]
  value: string
  onChange: (syndicateId: string) => void
}) {
  const t = useTranslations("Specialists")
  // Base UI uses null for "no value": every syndicate
  const items = [
    { value: null, label: t("allSyndicates") },
    ...syndicates.map((s) => ({ value: s.id ?? "", label: s.name ?? "" })),
  ]

  return (
    <Select
      items={items}
      value={value || null}
      onValueChange={(next) => onChange(next ?? "")}
    >
      <SelectTrigger
        aria-label={t("syndicateFilter")}
        className="h-9 w-full bg-card sm:w-60"
      >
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
