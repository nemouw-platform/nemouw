"use client"

import { generalErrorMessage } from "@workspace/auth/forms"
import { FormDialog, LoadError } from "@workspace/dashboard/components"
import { Button } from "@workspace/ui/components/button"
import { DataList, EmptyState } from "@workspace/ui/components/data-list"
import { PageHeader } from "@workspace/ui/components/page-header"
import { SearchField } from "@workspace/ui/components/search-field"
import { useLoad } from "@workspace/ui/hooks/use-load"
import { includesFolded } from "@workspace/ui/lib/search"
import { Building2Icon, PlusIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import * as React from "react"

import { syndicatePath } from "@/features/shell/sections"
import { CreateSyndicateForm } from "@/features/syndicates/create-syndicate-form"
import { SyndicateRow } from "@/features/syndicates/syndicate-row"
import { useLookups } from "@/features/syndicates/use-lookups"
import { useRouter } from "@/i18n/navigation"
import { syndicatesApi } from "@/lib/api"

/**
 * /syndicates: every syndicate, searchable by name, specialty or country,
 * and the popup that sets up a new one with its owner
 */
export function SyndicatesSection() {
  const t = useTranslations("Syndicates")
  const tFormErrors = useTranslations("Form.errors")
  const router = useRouter()
  const load = useLoad((signal) => syndicatesApi.list({ signal }))
  const lookups = useLookups()
  const [search, setSearch] = React.useState("")
  const [creating, setCreating] = React.useState(false)

  const detailOf = (specialtyId?: string, countryId?: string) =>
    [lookups.specialtyLabel(specialtyId), lookups.countryName(countryId)]
      .filter(Boolean)
      .join(" · ")
  const rows = (load.data ?? [])
    .map((syndicate) => ({
      syndicate,
      detail: detailOf(syndicate.specialty_id, syndicate.country_id),
    }))
    .filter(
      (row) =>
        includesFolded(row.syndicate.name ?? "", search) ||
        includesFolded(row.detail, search)
    )
    .sort((a, b) =>
      (a.syndicate.name ?? "").localeCompare(b.syndicate.name ?? "")
    )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t("description")}
        action={
          <Button onClick={() => setCreating(true)}>
            <PlusIcon data-icon="inline-start" />
            {t("new")}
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
          items={rows}
          getKey={(row) => row.syndicate.id ?? ""}
          className="gap-3"
          empty={
            <EmptyState
              icon={Building2Icon}
              title={
                search.trim()
                  ? t("noMatch", { search: search.trim() })
                  : t("empty")
              }
            />
          }
          renderCard={(row) => (
            <SyndicateRow syndicate={row.syndicate} detail={row.detail} />
          )}
        />
      )}
      <FormDialog open={creating} onClose={() => setCreating(false)}>
        {creating && (
          <CreateSyndicateForm
            specialties={lookups.specialties.filter((s) => s.is_active)}
            countries={lookups.countries.filter((c) => c.is_active)}
            onSaved={(syndicate) =>
              router.push(syndicatePath(syndicate.id ?? ""))
            }
            onCancel={() => setCreating(false)}
          />
        )}
      </FormDialog>
    </div>
  )
}
