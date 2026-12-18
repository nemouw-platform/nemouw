"use client"

import { StaffManager } from "@workspace/dashboard/staff"
import { PageHeader } from "@workspace/ui/components/page-header"
import { useTranslations } from "next-intl"

import { useSyndicate } from "@/features/syndicate/me/syndicate-provider"

/**
 * /syndicate/staff: who reviews for the syndicate. Everyone sees the list;
 * the owner invites, renames and removes.
 */
export function StaffSection() {
  const t = useTranslations("Syndicate.staff")
  const { syndicate, member: me, isOwner } = useSyndicate()

  return (
    <div className="flex flex-col gap-6">
      <StaffManager
        syndicateId={syndicate.id ?? ""}
        currentStaffId={me.id}
        canManage={isOwner}
        header={(invite) => (
          <PageHeader
            title={t("title")}
            description={isOwner ? t("ownerDescription") : t("description")}
            action={invite}
          />
        )}
      />
    </div>
  )
}
