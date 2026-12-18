"use client"

import type { SyndicateStaffResponse } from "@workspace/api"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { AccountStatusBadge } from "@workspace/ui/components/status-badge"
import { AtSignIcon, CrownIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { useTranslations } from "next-intl"

import { ConfirmButton } from "../components/confirm-button"
import { useDashboardConfig } from "../config"
import { staffName } from "./staff-forms"

interface StaffCardProps {
  member: SyndicateStaffResponse
  /** The signed-in user's own row */
  isYou: boolean
  /** Edit the title and remove (the owner, admins) */
  canManage: boolean
  /** Also fix a pending invite's email and hand over ownership (admins) */
  canAdminister: boolean
  /** The current owner's name, for the hand-over question */
  ownerName: string
  onEdit: () => void
  onEditEmail: () => void
  onRemoved: (id: string) => void
  /** Ownership moved to this member: the list changes on two rows */
  onOwnerChanged: () => void
}

/** One staff member: who they are, their title, and whether they joined yet */
export function StaffCard({
  member,
  isYou,
  canManage,
  canAdminister,
  ownerName,
  onEdit,
  onEditEmail,
  onRemoved,
  onOwnerChanged,
}: StaffCardProps) {
  const t = useTranslations("Staff")
  const { syndicates } = useDashboardConfig()
  const name = staffName(member)
  const invited = member.user?.user_status === "pending"
  const syndicateId = member.syndicate_id ?? ""
  const id = member.id ?? ""

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{name}</span>
          {isYou && (
            <span className="text-xs text-muted-foreground">{t("you")}</span>
          )}
          {member.is_owner && (
            <Badge>
              <CrownIcon data-icon="inline-start" />
              {t("owner")}
            </Badge>
          )}
          {invited && (
            <AccountStatusBadge status="pending">
              {t("invited")}
            </AccountStatusBadge>
          )}
        </div>
        <span className="text-sm break-words text-muted-foreground">
          {[member.title, member.user?.email].filter(Boolean).join(" · ")}
        </span>
      </div>

      {canManage && (
        <div className="flex shrink-0 flex-wrap justify-end gap-2">
          {/* The owner stays until an admin hands ownership over */}
          {!member.is_owner && (
            <ConfirmButton
              title={t("remove.title")}
              description={t("remove.description", { name })}
              confirmLabel={t("remove.confirm")}
              cancelLabel={t("remove.cancel")}
              onConfirm={async () => {
                await syndicates.removeStaff(syndicateId, id)
                onRemoved(id)
              }}
            >
              <Trash2Icon data-icon="inline-start" />
              {t("remove.action")}
            </ConfirmButton>
          )}
          {canAdminister && !member.is_owner && (
            <ConfirmButton
              title={t("makeOwner.title", { name })}
              description={t("makeOwner.description", {
                name,
                owner: ownerName,
              })}
              confirmLabel={t("makeOwner.confirm")}
              cancelLabel={t("makeOwner.cancel")}
              destructive={false}
              onConfirm={async () => {
                await syndicates.changeOwner(syndicateId, id)
                onOwnerChanged()
              }}
            >
              <CrownIcon data-icon="inline-start" />
              {t("makeOwner.action")}
            </ConfirmButton>
          )}
          {canAdminister && invited && (
            <Button variant="outline" size="sm" onClick={onEditEmail}>
              <AtSignIcon data-icon="inline-start" />
              {t("changeEmail")}
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={onEdit}>
            <PencilIcon data-icon="inline-start" />
            {t("edit")}
          </Button>
        </div>
      )}
    </div>
  )
}
