"use client"

import type { CredentialResponse } from "@workspace/api"
import { ConfirmButton } from "@workspace/dashboard/components"
import { CredentialCardFrame } from "@workspace/dashboard/credentials"
import { Button } from "@workspace/ui/components/button"
import { PencilIcon, Trash2Icon } from "lucide-react"
import { useTranslations } from "next-intl"

import { credentialsApi } from "@/lib/api"

/** A specialist's own credential: withdraw it, or edit it while under review */
export function CredentialCard({
  credential,
  onEdit,
  onWithdrawn,
}: {
  credential: CredentialResponse
  onEdit: () => void
  onWithdrawn: (id: string) => void
}) {
  const t = useTranslations("Credentials")
  const status = credential.verification_status ?? "pending"
  const id = credential.id

  return (
    <CredentialCardFrame
      credential={credential}
      getDocumentLink={id ? () => credentialsApi.documentLink(id) : undefined}
      notice={
        status === "rejected" &&
        (credential.rejection_reason
          ? t("card.rejectedBecause", { reason: credential.rejection_reason })
          : t("card.rejected"))
      }
    >
      <WithdrawButton credential={credential} onWithdrawn={onWithdrawn} />
      {/* A verified credential cannot change: withdraw it and add a new one */}
      {status !== "verified" && (
        <Button variant="outline" size="sm" onClick={onEdit}>
          <PencilIcon data-icon="inline-start" />
          {t("card.edit")}
        </Button>
      )}
    </CredentialCardFrame>
  )
}

/** Withdraw, after a confirmation that says what it removes */
function WithdrawButton({
  credential,
  onWithdrawn,
}: {
  credential: CredentialResponse
  onWithdrawn: (id: string) => void
}) {
  const t = useTranslations("Credentials.withdraw")

  return (
    <ConfirmButton
      title={t("title")}
      description={t(
        credential.verification_status === "verified"
          ? "verifiedDescription"
          : "description",
        { title: credential.title ?? "" }
      )}
      confirmLabel={t("confirm")}
      cancelLabel={t("cancel")}
      onConfirm={async () => {
        if (!credential.id) return
        await credentialsApi.withdraw(credential.id)
        onWithdrawn(credential.id)
      }}
    >
      <Trash2Icon data-icon="inline-start" />
      {t("action")}
    </ConfirmButton>
  )
}
