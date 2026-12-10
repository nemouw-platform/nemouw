"use client"

import { isApiError, type SyndicateResponse } from "@workspace/api"
import { generalErrorMessage } from "@workspace/auth/forms"
import { BackLink, LoadError } from "@workspace/dashboard/components"
import { StaffManager } from "@workspace/dashboard/staff"
import { SyndicateDetailsForm } from "@workspace/dashboard/syndicate-details"
import { buttonVariants } from "@workspace/ui/components/button"
import { FormAlert } from "@workspace/ui/components/form/form-alert"
import { PageHeader } from "@workspace/ui/components/page-header"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useLoad } from "@workspace/ui/hooks/use-load"
import { UserRoundCheckIcon } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import * as React from "react"

import {
  ADMIN_SECTIONS,
  syndicateSpecialistsPath,
} from "@/features/shell/sections"
import { useLookups } from "@/features/syndicates/use-lookups"
import { Link } from "@/i18n/navigation"
import { syndicatesApi } from "@/lib/api"

/** /syndicates/view?id=…: a syndicate's details and its staff */
export function SyndicateView() {
  const t = useTranslations("Syndicates.view")
  const id = useSearchParams().get("id")

  return (
    <div className="flex flex-col gap-6">
      <BackLink href={ADMIN_SECTIONS.syndicates.href} label={t("back")} />
      {id ? (
        <SyndicatePage key={id} syndicateId={id} />
      ) : (
        <FormAlert>{t("notFound")}</FormAlert>
      )}
    </div>
  )
}

function SyndicatePage({ syndicateId }: { syndicateId: string }) {
  const t = useTranslations("Syndicates.view")
  const tFormErrors = useTranslations("Form.errors")
  const lookups = useLookups()
  const load = useLoad((signal) => syndicatesApi.get(syndicateId, { signal }))
  // What a save returned, over what was loaded
  const [saved, setSaved] = React.useState<SyndicateResponse>()
  const syndicate = saved ?? load.data

  if (load.failed) {
    return isApiError(load.error) && load.error.status === 404 ? (
      <FormAlert>{t("notFound")}</FormAlert>
    ) : (
      <LoadError
        message={generalErrorMessage(load.error, tFormErrors)}
        onRetry={load.retry}
      />
    )
  }
  if (!syndicate) {
    return (
      <div className="flex flex-col gap-6" aria-busy>
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  const detail = [
    lookups.specialtyLabel(syndicate.specialty_id),
    lookups.countryName(syndicate.country_id),
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <>
      <PageHeader
        title={syndicate.name}
        description={detail}
        action={
          <Link
            href={syndicateSpecialistsPath(syndicateId)}
            className={buttonVariants({ variant: "outline" })}
          >
            <UserRoundCheckIcon data-icon="inline-start" />
            {t("specialists")}
          </Link>
        }
      />
      <SyndicateDetailsForm syndicate={syndicate} canEdit onSaved={setSaved} />
      <StaffManager
        syndicateId={syndicateId}
        canManage
        canAdminister
        header={(invite) => (
          <PageHeader
            level={2}
            title={t("staffTitle")}
            description={t("staffDescription")}
            action={invite}
          />
        )}
      />
    </>
  )
}
