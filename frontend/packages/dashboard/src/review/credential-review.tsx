"use client"

import type { CredentialResponse } from "@workspace/api"
import { BadgeCheckIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import * as React from "react"

import { ActionButton } from "../components/action-button"
import { CredentialCardFrame } from "../credentials/credential-card-frame"
import { RejectButton } from "./reason-form"
import { useDashboardConfig } from "../config"

/**
 * A credential as its reviewer sees it: the document to check, then
 * Verify or Reject. A decision can be changed later, e.g. a verified
 * licence that turns out to be revoked. Neither shows while the
 * specialist's account is suspended.
 */
export function CredentialReview({
  credential,
  reviewable,
  onChange,
}: {
  credential: CredentialResponse
  /** False while the specialist cannot be reviewed (a suspended account) */
  reviewable: boolean
  /** Gets the credential as the backend saved the decision */
  onChange: (credential: CredentialResponse) => void
}) {
  const t = useTranslations("Review.credential")
  const { reviews } = useDashboardConfig()
  const [error, setError] = React.useState<string | null>(null)
  const id = credential.id ?? ""
  const status = credential.verification_status ?? "pending"

  return (
    <CredentialCardFrame
      credential={credential}
      getDocumentLink={() => reviews.credentialDocument(id)}
      notice={
        error ??
        (status === "rejected" &&
          credential.rejection_reason &&
          t("rejectedBecause", { reason: credential.rejection_reason }))
      }
    >
      {reviewable && status !== "rejected" && (
        <RejectButton
          label={t("reject")}
          title={t("rejectTitle")}
          description={t("rejectDescription", {
            title: credential.title ?? "",
          })}
          submitLabel={t("rejectSubmit")}
          onSubmit={async (reason, signal) =>
            onChange(await reviews.rejectCredential(id, reason, { signal }))
          }
        />
      )}
      {reviewable && status !== "verified" && (
        <ActionButton
          size="sm"
          icon={<BadgeCheckIcon data-icon="inline-start" />}
          onFailure={setError}
          onAction={async () => onChange(await reviews.verifyCredential(id))}
        >
          {t("verify")}
        </ActionButton>
      )}
    </CredentialCardFrame>
  )
}
