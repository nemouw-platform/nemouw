"use client"

import { isApiError, type UserSummary } from "@workspace/api"
import { ConfirmButton } from "@workspace/dashboard/components"
import { BanIcon, CircleCheckIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { accountName } from "@/features/accounts/account-row"

/**
 * Suspends an active account (it can no longer log in) or lifts the
 * suspension, after asking. An invite not accepted yet, or a deleted
 * account, has neither (the backend refuses them).
 */
export function SuspendButton<T extends UserSummary>({
  account,
  suspend,
  unsuspend,
  onChanged,
}: {
  account: UserSummary
  suspend: () => Promise<T>
  unsuspend: () => Promise<T>
  /** Gets the account as the backend saved it */
  onChanged: (account: T) => void
}) {
  const t = useTranslations("Accounts")
  const name = accountName(account)
  const errorMessage = (error: unknown) =>
    isApiError(error) && error.code === "INVALID_TARGET"
      ? t("invalidTarget")
      : null

  if (account.user_status === "suspended") {
    return (
      <ConfirmButton
        title={t("unsuspend.title", { name })}
        description={t("unsuspend.description")}
        confirmLabel={t("unsuspend.confirm")}
        cancelLabel={t("unsuspend.cancel")}
        destructive={false}
        errorMessage={errorMessage}
        onConfirm={async () => onChanged(await unsuspend())}
      >
        <CircleCheckIcon data-icon="inline-start" />
        {t("unsuspend.action")}
      </ConfirmButton>
    )
  }
  if (account.user_status !== "active") return null
  return (
    <ConfirmButton
      title={t("suspend.title", { name })}
      description={t("suspend.description")}
      confirmLabel={t("suspend.confirm")}
      cancelLabel={t("suspend.cancel")}
      errorMessage={errorMessage}
      onConfirm={async () => onChanged(await suspend())}
    >
      <BanIcon data-icon="inline-start" />
      {t("suspend.action")}
    </ConfirmButton>
  )
}
