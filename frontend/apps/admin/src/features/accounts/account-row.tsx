"use client"

import type { UserSummary } from "@workspace/api"
import { LinkRow } from "@workspace/dashboard/components"
import { Badge } from "@workspace/ui/components/badge"
import { AccountStatusBadge } from "@workspace/ui/components/status-badge"
import { useTranslations } from "next-intl"

/** "Rana Haddad", or the email until a name is known */
export function accountName(account: UserSummary): string {
  const name = [account.first_name, account.last_name].filter(Boolean).join(" ")
  return name || account.email || ""
}

/** An account in a list: who, their email, their role and status */
export function AccountRow({
  href,
  account,
  showRole = true,
  isYou = false,
}: {
  href: string
  account: UserSummary
  /** Off where every row has the same role (the admins) */
  showRole?: boolean
  /** The signed-in admin's own row */
  isYou?: boolean
}) {
  const t = useTranslations("Accounts")
  const status = account.user_status ?? "active"

  return (
    <LinkRow href={href}>
      <span className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-medium">
            {accountName(account)}
            {isYou && (
              <span className="ms-2 text-xs font-normal text-muted-foreground">
                {t("you")}
              </span>
            )}
          </span>
          <span className="truncate text-sm text-muted-foreground" dir="ltr">
            {account.email}
          </span>
        </span>
        <span className="flex flex-wrap gap-1.5 sm:ms-auto sm:justify-end">
          {showRole && account.role && (
            <Badge variant="outline">{t(`role.${account.role}`)}</Badge>
          )}
          {status !== "active" && (
            <AccountStatusBadge status={status}>
              {t(`status.${status}`)}
            </AccountStatusBadge>
          )}
        </span>
      </span>
    </LinkRow>
  )
}
