"use client"

import type { SyndicateResponse } from "@workspace/api"
import { RecordPage } from "@workspace/dashboard/components"
import { StaffManager } from "@workspace/dashboard/staff"
import { SyndicateDetailsForm } from "@workspace/dashboard/syndicate-details"
import { buttonVariants } from "@workspace/ui/components/button"
import { PageHeader } from "@workspace/ui/components/page-header"
import { UserRoundCheckIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { useLookups } from "@/features/lookups/use-lookups"
import {
  ADMIN_SECTIONS,
  syndicateSpecialistsPath,
} from "@/features/shell/sections"
import { Link } from "@/i18n/navigation"
import { syndicatesApi } from "@/lib/api"

/** /syndicates/view?id=…: a syndicate's details and its staff */
export function SyndicateView() {
  const t = useTranslations("Syndicates.view")

  return (
    <RecordPage
      back={{ href: ADMIN_SECTIONS.syndicates.href, label: t("back") }}
      notFound={t("notFound")}
      load={(id, signal) => syndicatesApi.get(id, { signal })}
    >
      {(syndicate, replace) => (
        <SyndicatePage syndicate={syndicate} onSaved={replace} />
      )}
    </RecordPage>
  )
}

function SyndicatePage({
  syndicate,
  onSaved,
}: {
  syndicate: SyndicateResponse
  onSaved: (syndicate: SyndicateResponse) => void
}) {
  const t = useTranslations("Syndicates.view")
  const lookups = useLookups()
  const syndicateId = syndicate.id ?? ""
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
      <SyndicateDetailsForm syndicate={syndicate} canEdit onSaved={onSaved} />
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
