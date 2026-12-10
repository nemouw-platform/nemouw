"use client"

import type { SpecialistManagementRow } from "@workspace/api"
import { Badge } from "@workspace/ui/components/badge"
import { StatusBadge } from "@workspace/ui/components/status-badge"
import { BanIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { LinkRow } from "../components/link-row"
import { useDashboardConfig } from "../config"
import { SpecialistIdentity } from "../review/specialist-identity"

/**
 * A specialist in the queue: who, their status, what waits for review, and
 * `detail` when the area adds one (the admin's: their syndicate)
 */
export function QueueRow({
  row,
  detail,
}: {
  row: SpecialistManagementRow
  detail?: string | null
}) {
  const t = useTranslations("Review.queue")
  const tStatus = useTranslations("Review.status")
  const { reviewPath } = useDashboardConfig()
  const status = row.verification_status ?? "pending"
  const pending = row.pending_credentials_count ?? 0
  const facts = [
    detail,
    pending > 0
      ? t("pendingCredentials", { count: pending })
      : t("noCredentialsWaiting"),
  ].filter(Boolean)

  return (
    <LinkRow href={reviewPath(row.id ?? "")}>
      {/* Phones: status and facts under the name; wider: at the end */}
      <span className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <SpecialistIdentity specialist={row} />
        <span className="flex min-w-0 flex-col gap-1.5 sm:ms-auto sm:max-w-1/2 sm:shrink-0 sm:items-end">
          <span className="flex flex-wrap gap-1.5 sm:justify-end">
            {row.user_status === "suspended" && (
              <Badge variant="destructive">
                <BanIcon data-icon="inline-start" />
                {tStatus("suspended")}
              </Badge>
            )}
            <StatusBadge status={status}>{tStatus(status)}</StatusBadge>
          </span>
          <span className="text-xs text-pretty text-muted-foreground sm:text-end">
            {facts.join(" · ")}
          </span>
        </span>
      </span>
    </LinkRow>
  )
}
