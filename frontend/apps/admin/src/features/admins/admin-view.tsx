"use client"

import type { UserSummary } from "@workspace/api"
import { RecordPage } from "@workspace/dashboard/components"
import { buttonVariants } from "@workspace/ui/components/button"
import { FactsCard } from "@workspace/ui/components/data-list"
import { PageHeader } from "@workspace/ui/components/page-header"
import { AccountStatusBadge } from "@workspace/ui/components/status-badge"
import { PencilIcon } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"

import { accountName } from "@/features/accounts/account-row"
import { SuspendButton } from "@/features/accounts/suspend-button"
import { ADMIN_SECTIONS, userPath } from "@/features/shell/sections"
import { Link } from "@/i18n/navigation"
import { adminApi } from "@/lib/api"

/** /admins/view?id=…: an admin, and whether they can log in */
export function AdminView({ currentUserId }: { currentUserId?: string }) {
  const t = useTranslations("Admins.view")

  return (
    <RecordPage
      back={{ href: ADMIN_SECTIONS.admins.href, label: t("back") }}
      notFound={t("notFound")}
      load={(id, signal) => adminApi.getAdmin(id, { signal })}
    >
      {(admin, replace) => (
        <AdminPage
          admin={admin}
          isYou={admin.id === currentUserId}
          onChanged={replace}
        />
      )}
    </RecordPage>
  )
}

function AdminPage({
  admin,
  isYou,
  onChanged,
}: {
  admin: UserSummary
  isYou: boolean
  onChanged: (admin: UserSummary) => void
}) {
  const t = useTranslations("Admins.view")
  const tAccounts = useTranslations("Accounts")
  const format = useFormatter()
  const id = admin.id ?? ""
  const status = admin.user_status ?? "active"

  return (
    <>
      <PageHeader
        title={accountName(admin)}
        description={<span dir="ltr">{admin.email}</span>}
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              href={userPath(id)}
              className={buttonVariants({ variant: "outline" })}
            >
              <PencilIcon data-icon="inline-start" />
              {t("editAccount")}
            </Link>
            {/* No one suspends themselves: the last admin could lock everyone out */}
            {!isYou && (
              <SuspendButton
                account={admin}
                suspend={() => adminApi.suspendAdmin(id)}
                unsuspend={() => adminApi.unsuspendAdmin(id)}
                onChanged={onChanged}
              />
            )}
          </div>
        }
      />
      <FactsCard
        facts={[
          {
            id: "status",
            label: t("status"),
            value: (
              <AccountStatusBadge status={status}>
                {tAccounts(`status.${status}`)}
              </AccountStatusBadge>
            ),
          },
          {
            id: "joined",
            label: t("joined"),
            value: admin.created_at
              ? format.dateTime(new Date(admin.created_at), {
                  dateStyle: "medium",
                })
              : "",
          },
        ]}
      />
      {isYou && <p className="text-sm text-muted-foreground">{t("isYou")}</p>}
      {status === "pending" && (
        <p className="text-sm text-muted-foreground">{t("pendingHint")}</p>
      )}
    </>
  )
}
