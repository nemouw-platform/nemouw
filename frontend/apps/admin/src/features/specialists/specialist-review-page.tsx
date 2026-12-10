"use client"

import { SpecialistReviewPage as ReviewPage } from "@workspace/dashboard/review"
import { useTranslations } from "next-intl"

import { ADMIN_SECTIONS } from "@/features/shell/sections"

/** /specialists/review?id=…: the decision on a specialist and their credentials */
export function SpecialistReviewPage() {
  const t = useTranslations("Specialists.review")

  return (
    <ReviewPage
      back={{ href: ADMIN_SECTIONS.specialists.href, label: t("back") }}
      title={t("title")}
      description={t("description")}
    />
  )
}
