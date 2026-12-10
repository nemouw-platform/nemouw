"use client"

import type { SpecialistManagementRow } from "@workspace/api"
import { Link } from "@workspace/auth/i18n/navigation"
import { Badge } from "@workspace/ui/components/badge"
import { StatusBadge } from "@workspace/ui/components/status-badge"
import { BanIcon, ChevronRightIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { useReviewConfig } from "../review/review-config"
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
  const { reviewPath } = useReviewConfig()
  const status = row.verification_status ?? "pending"
  const pending = row.pending_credentials_count ?? 0
  const facts = [
    detail,
    pending > 0
      ? t("pendingCredentials", { count: pending })
      : t("noCredentialsWaiting"),
  ].filter(Boolean)

  return (
    <Link
      href={reviewPath(row.id ?? "")}
      className="group flex items-center gap-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-colors outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50"
    >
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
      <ChevronRightIcon
        aria-hidden
        className="size-4 shrink-0 text-muted-foreground rtl:-scale-x-100"
      />
    </Link>
  )
}
