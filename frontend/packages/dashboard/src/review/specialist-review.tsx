"use client"

import { isApiError } from "@workspace/api"
import { generalErrorMessage } from "@workspace/auth/forms"
import { DataList, EmptyState } from "@workspace/ui/components/data-list"
import { FormAlert } from "@workspace/ui/components/form/form-alert"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { FileTextIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { LoadError } from "../components/load-error"
import { CredentialReview } from "./credential-review"
import { SpecialistDecision } from "./specialist-decision"
import { isReviewable, useSpecialistReview } from "./use-specialist-review"

/**
 * The decision on one specialist, then each credential to review. Give
 * `syndicateId` when it is known (a syndicate's staff), so both load at
 * once; admins leave it out. Remount it (a React key) for another specialist.
 */
export function SpecialistReview({
  specialistId,
  syndicateId,
}: {
  specialistId: string
  syndicateId?: string
}) {
  const t = useTranslations("Review.specialist")
  const tFormErrors = useTranslations("Form.errors")
  const load = useSpecialistReview(specialistId, syndicateId)
  const review = load.review

  if (load.failed && isApiError(load.error) && load.error.status === 404) {
    // No such specialist, or not one this reviewer may see
    return <FormAlert>{t("notFound")}</FormAlert>
  }
  if (load.failed) {
    return (
      <LoadError
        message={generalErrorMessage(load.error, tFormErrors)}
        onRetry={load.retry}
      />
    )
  }
  if (!review) {
    return (
      <>
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </>
    )
  }

  return (
    <>
      <SpecialistDecision
        specialist={review.specialist}
        onChange={load.setSpecialist}
      />
      <section className="flex flex-col gap-3" aria-labelledby="credentials">
        <div className="flex flex-col gap-1">
          <h2 id="credentials" className="text-lg font-semibold">
            {t("credentialsTitle")}
          </h2>
          <p className="text-sm text-pretty text-muted-foreground">
            {t("credentialsDescription")}
          </p>
        </div>
        <DataList
          label={t("credentialsTitle")}
          items={review.credentials}
          getKey={(credential) => credential.id ?? ""}
          className="gap-3"
          empty={
            <EmptyState icon={FileTextIcon} title={t("credentialsEmpty")} />
          }
          renderCard={(credential) => (
            <CredentialReview
              credential={credential}
              reviewable={isReviewable(review.specialist)}
              onChange={load.setCredential}
            />
          )}
        />
      </section>
    </>
  )
}
