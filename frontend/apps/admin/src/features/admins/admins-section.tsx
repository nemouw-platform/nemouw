"use client"

import { generalErrorMessage } from "@workspace/auth/forms"
import { FormDialog, LoadError } from "@workspace/dashboard/components"
import { Button } from "@workspace/ui/components/button"
import { DataList, EmptyState } from "@workspace/ui/components/data-list"
import { PageHeader } from "@workspace/ui/components/page-header"
import { SearchField } from "@workspace/ui/components/search-field"
import { useLoad } from "@workspace/ui/hooks/use-load"
import { includesFolded } from "@workspace/ui/lib/search"
import { ShieldCheckIcon, UserPlusIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import * as React from "react"

import { accountName, AccountRow } from "@/features/accounts/account-row"
import { InviteAdminForm } from "@/features/admins/invite-admin-form"
import { adminPath } from "@/features/shell/sections"
import { useRouter } from "@/i18n/navigation"
import { adminApi } from "@/lib/api"

/**
 * /admins: everyone who runs Nemouw, searchable by name or email, and the
 * popup that invites another
 */
export function AdminsSection({ currentUserId }: { currentUserId?: string }) {
  const t = useTranslations("Admins")
  const tFormErrors = useTranslations("Form.errors")
  const router = useRouter()
  const load = useLoad((signal) => adminApi.listAdmins({ signal }))
  const [search, setSearch] = React.useState("")
  const [inviting, setInviting] = React.useState(false)

  const admins = (load.data ?? [])
    .filter(
      (admin) =>
        includesFolded(accountName(admin), search) ||
        includesFolded(admin.email ?? "", search)
    )
    .sort((a, b) => accountName(a).localeCompare(accountName(b)))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t("description")}
        action={
          <Button onClick={() => setInviting(true)}>
            <UserPlusIcon data-icon="inline-start" />
            {t("invite.action")}
          </Button>
        }
      />
      <SearchField
        value={search}
        onChange={setSearch}
        placeholder={t("searchPlaceholder")}
        label={t("searchLabel")}
        className="sm:w-72"
      />
      {load.failed ? (
        <LoadError
          message={generalErrorMessage(load.error, tFormErrors)}
          onRetry={load.retry}
        />
      ) : (
        <DataList
          label={t("list")}
          loading={load.isLoading}
          items={admins}
          getKey={(admin) => admin.id ?? ""}
          className="gap-3"
          empty={
            <EmptyState
              icon={ShieldCheckIcon}
              title={t("noMatch", { search: search.trim() })}
            />
          }
          renderCard={(admin) => (
            <AccountRow
              href={adminPath(admin.id ?? "")}
              account={admin}
              showRole={false}
              isYou={admin.id === currentUserId}
            />
          )}
        />
      )}
      <FormDialog open={inviting} onClose={() => setInviting(false)}>
        {inviting && (
          <InviteAdminForm
            onSaved={(admin) => router.push(adminPath(admin.id ?? ""))}
            onCancel={() => setInviting(false)}
          />
        )}
      </FormDialog>
    </div>
  )
}
