"use client"

import type { UserDetail } from "@workspace/api"
import { RecordPage } from "@workspace/dashboard/components"
import { buttonVariants } from "@workspace/ui/components/button"
import { FactsCard } from "@workspace/ui/components/data-list"
import { PageHeader } from "@workspace/ui/components/page-header"
import { AccountStatusBadge } from "@workspace/ui/components/status-badge"
import { ShieldCheckIcon } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"

import { accountName } from "@/features/accounts/account-row"
import { SuspendButton } from "@/features/accounts/suspend-button"
import { useLookups } from "@/features/lookups/use-lookups"
import { adminPath, ADMIN_SECTIONS } from "@/features/shell/sections"
import { AccountForm } from "@/features/users/account-form"
import { Link } from "@/i18n/navigation"
import { adminApi } from "@/lib/api"

/** /users/view?id=…: an account, its details, and whether it can log in */
export function UserView() {
  const t = useTranslations("Users.view")

  return (
    <RecordPage
      back={{ href: ADMIN_SECTIONS.users.href, label: t("back") }}
      notFound={t("notFound")}
      load={(id, signal) => adminApi.getUser(id, { signal })}
    >
      {(user, replace) => <UserPage user={user} onChanged={replace} />}
    </RecordPage>
  )
}

function UserPage({
  user,
  onChanged,
}: {
  user: UserDetail
  onChanged: (user: UserDetail) => void
}) {
  const t = useTranslations("Users.view")
  const tAccounts = useTranslations("Accounts")
  const format = useFormatter()
  const { countries } = useLookups()
  const id = user.id ?? ""
  const status = user.user_status ?? "active"
  const date = (value: string | null | undefined) =>
    value
      ? format.dateTime(new Date(value), { dateStyle: "medium" })
      : t("never")

  return (
    <>
      <PageHeader
        title={accountName(user)}
        description={<span dir="ltr">{user.email}</span>}
        action={
          // Admins are suspended from their own section
          user.role === "admin" ? (
            <Link
              href={adminPath(id)}
              className={buttonVariants({ variant: "outline" })}
            >
              <ShieldCheckIcon data-icon="inline-start" />
              {t("adminPage")}
            </Link>
          ) : (
            <SuspendButton
              account={user}
              suspend={() => adminApi.suspendUser(id)}
              unsuspend={() => adminApi.unsuspendUser(id)}
              onChanged={onChanged}
            />
          )
        }
      />
      <FactsCard
        facts={[
          {
            id: "role",
            label: t("role"),
            value: user.role ? tAccounts(`role.${user.role}`) : "",
          },
          {
            id: "status",
            label: t("status"),
            value: (
              <AccountStatusBadge status={status}>
                {tAccounts(`status.${status}`)}
              </AccountStatusBadge>
            ),
          },
          { id: "joined", label: t("joined"), value: date(user.created_at) },
          {
            id: "lastLogin",
            label: t("lastLogin"),
            value: date(user.last_login_at),
          },
        ]}
      />
      <AccountForm user={user} countries={countries} onSaved={onChanged} />
    </>
  )
}
