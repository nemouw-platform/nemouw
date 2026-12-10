"use client"

import { FormAlert } from "@workspace/ui/components/form/form-alert"
import { PageHeader } from "@workspace/ui/components/page-header"
import { useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"

import { BackLink } from "../components/back-link"
import { SpecialistReview } from "./specialist-review"

interface SpecialistReviewPageProps {
  /** The way back to the list, e.g. { href: "/syndicate", label: "All reviews" } */
  back: { href: string; label: string }
  title: string
  description: string
  /** The reviewer's syndicate, when there is one (see SpecialistReview) */
  syndicateId?: string
}

/**
 * A specialist's review page (…?id=<specialist id>): the way back to the
 * list, the heading, then the decision and the credentials
 */
export function SpecialistReviewPage({
  back,
  title,
  description,
  syndicateId,
}: SpecialistReviewPageProps) {
  const t = useTranslations("Review.specialist")
  const id = useSearchParams().get("id")

  return (
    <div className="flex flex-col gap-6">
      <BackLink {...back} />
      <PageHeader title={title} description={description} />
      {id ? (
        <SpecialistReview
          key={id}
          specialistId={id}
          syndicateId={syndicateId}
        />
      ) : (
        <FormAlert>{t("notFound")}</FormAlert>
      )}
    </div>
  )
}
