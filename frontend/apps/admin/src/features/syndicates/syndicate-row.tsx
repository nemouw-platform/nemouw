"use client"

import type { SyndicateSummary } from "@workspace/api"
import { LinkRow } from "@workspace/dashboard/components"

import { syndicatePath } from "@/features/shell/sections"

/** A syndicate in the list: its name, then its specialty and country */
export function SyndicateRow({
  syndicate,
  detail,
}: {
  syndicate: SyndicateSummary
  /** "Physiotherapy · Lebanon" */
  detail: string
}) {
  return (
    <LinkRow href={syndicatePath(syndicate.id ?? "")}>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate font-medium">{syndicate.name}</span>
        {detail && (
          <span className="truncate text-sm text-muted-foreground">
            {detail}
          </span>
        )}
      </span>
    </LinkRow>
  )
}
