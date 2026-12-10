"use client"

import { SpecialistReviewPage } from "@workspace/dashboard/review"
import { useTranslations } from "next-intl"

import { useSyndicate } from "@/features/syndicate/me/syndicate-provider"
import { SYNDICATE_SECTIONS } from "@/features/syndicate/sections"

/** /syndicate/specialist?id=…: the decision on a specialist and their credentials */
export function SpecialistReview() {
  const t = useTranslations("Syndicate.specialist")
  const { syndicate } = useSyndicate()

  return (
    <SpecialistReviewPage
      back={{ href: SYNDICATE_SECTIONS.review.href, label: t("back") }}
      title={t("title")}
      description={t("description")}
      syndicateId={syndicate.id}
    />
  )
}
