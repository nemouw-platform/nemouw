"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import type { UserSummary } from "@workspace/api"
import {
  applyCodeErrors,
  applyFieldErrors,
  useFormRequest,
} from "@workspace/auth/forms"
import {
  createInviteeShape,
  EMPTY_INVITEE,
  INVITEE_FIELDS,
  InviteeFields,
  useInviteeLabels,
  type InviteeValues,
} from "@workspace/dashboard/invite"
import { FormCard } from "@workspace/ui/components/form/form-card"
import { SubmitButton } from "@workspace/ui/components/form/submit-button"
import { useTranslations } from "next-intl"
import * as React from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { adminApi } from "@/lib/api"

/**
 * Invites a new admin: they get an email with a link to set their password,
 * and can sign in to the admin app once they have
 */
export function InviteAdminForm({
  onSaved,
  onCancel,
}: {
  onSaved: (admin: UserSummary) => void
  onCancel: () => void
}) {
  const t = useTranslations("Admins.invite")
  const tInvite = useTranslations("Invite")
  const tFormErrors = useTranslations("Form.errors")
  const labels = useInviteeLabels()
  const schema = React.useMemo(
    () => z.object(createInviteeShape(labels, tFormErrors)),
    [labels, tFormErrors]
  )
  const form = useForm<InviteeValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_INVITEE,
    mode: "onTouched",
  })
  const save = useFormRequest(
    (signal, values: InviteeValues) => adminApi.inviteAdmin(values, { signal }),
    {
      onSuccess: onSaved,
      onError: (error) =>
        applyCodeErrors(form, error, {
          EMAIL_TAKEN: { field: "email", message: tInvite("emailTaken") },
        }) || applyFieldErrors(form, error, INVITEE_FIELDS, tFormErrors),
    }
  )

  return (
    <FormCard
      title={t("title")}
      description={t("description")}
      onSubmit={form.handleSubmit((values) => save.run(values))}
      formError={save.formError}
      cancel={{ label: t("cancel"), onClick: onCancel }}
      submit={
        <SubmitButton
          pending={save.isPending}
          pendingLabel={t("sending")}
          size="default"
        >
          {t("submit")}
        </SubmitButton>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <InviteeFields form={form} />
      </div>
    </FormCard>
  )
}
