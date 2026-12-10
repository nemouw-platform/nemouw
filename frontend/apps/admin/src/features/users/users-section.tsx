"use client"

import type { Role, UserDetail, UserStatus } from "@workspace/api"
import {
  PagedList,
  PAGE_SIZE,
  searchParam,
} from "@workspace/dashboard/paged-list"
import { EmptyState } from "@workspace/ui/components/data-list"
import { FilterSelect } from "@workspace/ui/components/filter-select"
import { PageHeader } from "@workspace/ui/components/page-header"
import { UsersIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import * as React from "react"

import { AccountRow } from "@/features/accounts/account-row"
import { userPath } from "@/features/shell/sections"
import { adminApi } from "@/lib/api"

/** The tabs, by account status; "all" first */
const TABS = ["all", "active", "pending", "suspended"] as const
type UsersTab = (typeof TABS)[number]

/** The roles to filter by */
const ROLES: readonly Role[] = [
  "specialist",
  "syndicate_staff",
  "patient",
  "admin",
]

/**
 * /users: every account on Nemouw, of any role, newest first, by status,
 * with a search by name or email and a filter by role
 */
export function UsersSection() {
  const t = useTranslations("Users")
  const tAccounts = useTranslations("Accounts")
  const [role, setRole] = React.useState<Role | "">("")

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      <PagedList<UsersTab, UserDetail>
        tabs={TABS.map((tab) => ({ value: tab, label: t(`tabs.${tab}`) }))}
        tabsLabel={t("tabsLabel")}
        search={{
          label: t("searchLabel"),
          placeholder: t("searchPlaceholder"),
        }}
        load={(query, signal) =>
          adminApi.listUsers(
            {
              role: role || undefined,
              user_status:
                query.tab === "all" ? undefined : (query.tab as UserStatus),
              ...searchParam(query.search),
              page: query.page,
              page_size: PAGE_SIZE,
            },
            { signal }
          )
        }
        filterKey={role}
        filters={
          <FilterSelect
            options={ROLES.map((value) => ({
              value,
              label: tAccounts(`role.${value}`),
            }))}
            value={role}
            onChange={(value) => setRole(value as Role | "")}
            allLabel={t("allRoles")}
            label={t("roleFilter")}
          />
        }
        getKey={(user) => user.id ?? ""}
        renderRow={(user) => (
          <AccountRow href={userPath(user.id ?? "")} account={user} />
        )}
        empty={(query) => (
          <EmptyState
            icon={UsersIcon}
            title={
              query.search.trim()
                ? t("noMatch", { search: query.search.trim() })
                : t("empty")
            }
          />
        )}
      />
    </div>
  )
}
