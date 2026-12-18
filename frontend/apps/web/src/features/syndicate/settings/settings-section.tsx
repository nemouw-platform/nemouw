"use client"

import { SyndicateDetailsForm } from "@workspace/dashboard/syndicate-details"
import { PageHeader } from "@workspace/ui/components/page-header"
import { useTranslations } from "next-intl"

import { useSyndicate } from "@/features/syndicate/me/syndicate-provider"

/** /syndicate/settings: the syndicate's own details, edited by its owner */
export function SettingsSection() {
  const t = useTranslations("Syndicate.settings")
  const { syndicate, setSyndicate, isOwner } = useSyndicate()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      <SyndicateDetailsForm
        syndicate={syndicate}
        canEdit={isOwner}
        onSaved={setSyndicate}
      />
    </div>
  )
}
