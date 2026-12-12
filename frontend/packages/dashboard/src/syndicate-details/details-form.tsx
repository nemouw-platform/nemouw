"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import type { SyndicateResponse } from "@workspace/api"
import { useTranslations } from "next-intl"
import * as React from "react"
import { useForm } from "react-hook-form"

import { applyFieldErrors, useFormRequest } from "@workspace/auth/forms"
import { FormCard } from "@workspace/ui/components/form/form-card"
import { FormControllerField } from "@workspace/ui/components/form/form-controller-field"
import { FormTextField } from "@workspace/ui/components/form/form-field"
import { SubmitButton } from "@workspace/ui/components/form/submit-button"

import { useDashboardConfig } from "../config"
import { PhoneInput } from "../phone/phone-input"
import {
  createSyndicateSchema,
  SYNDICATE_FIELDS,
  toSyndicateRequest,
  toSyndicateValues,
  type SyndicateValues,
} from "./details-schema"

/**
 * The syndicate's name and how specialists and patients reach it. The
 * owner and admins edit them; the rest of the staff see them read-only.
 */
export function SyndicateDetailsForm({
  syndicate,
  canEdit,
  onSaved,
}: {
  syndicate: SyndicateResponse
  canEdit: boolean
  /** Gets the syndicate as the backend saved it */
  onSaved: (syndicate: SyndicateResponse) => void
}) {
  const t = useTranslations("SyndicateDetails")
  const tFormErrors = useTranslations("Form.errors")
  const { syndicates } = useDashboardConfig()
  const schema = React.useMemo(
    () =>
      createSyndicateSchema({ name: t("name") }, tFormErrors, {
        phoneFormat: t("phoneFormat"),
      }),
    [t, tFormErrors]
  )
  const form = useForm<SyndicateValues>({
    resolver: zodResolver(schema),
    defaultValues: toSyndicateValues(syndicate),
    mode: "onTouched",
  })
  const save = useFormRequest(
    (signal, values: SyndicateValues) =>
      syndicates.update(syndicate.id ?? "", toSyndicateRequest(values), {
        signal,
      }),
    {
      onSuccess: (saved) => {
        onSaved(saved)
        form.reset(toSyndicateValues(saved))
      },
      onError: (error) =>
        applyFieldErrors(form, error, SYNDICATE_FIELDS, tFormErrors),
    }
  )
  const { errors, isDirty } = form.formState
  // Not loaded (see createSyndicateSchema): say that blank keeps them
  const contactHint =
    canEdit && !syndicate.contact_email ? t("keepHint") : undefined

  return (
    <FormCard
      title={t("detailsTitle")}
      description={canEdit ? t("detailsDescription") : t("readOnly")}
      onSubmit={form.handleSubmit((values) => save.run(values))}
      formError={save.formError}
      savedMessage={save.succeeded && !isDirty ? t("saved") : undefined}
      submit={
        canEdit ? (
          <SubmitButton
            pending={save.isPending}
            pendingLabel={t("saving")}
            size="default"
          >
            {t("save")}
          </SubmitButton>
        ) : undefined
      }
    >
      <fieldset disabled={!canEdit} className="contents">
        <FormTextField
          id="name"
          required
          label={t("name")}
          placeholder={t("namePlaceholder")}
          error={errors.name}
          {...form.register("name")}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <FormTextField
            id="contact_email"
            type="email"
            dir="ltr"
            autoComplete="email"
            label={t("email")}
            description={contactHint}
            placeholder={t("emailPlaceholder")}
            error={errors.contact_email}
            {...form.register("contact_email")}
          />
          <FormControllerField
            name="contact_phone"
            control={form.control}
            label={t("phone")}
            description={contactHint}
            error={errors.contact_phone}
            render={(props) => <PhoneInput {...props} disabled={!canEdit} />}
          />
        </div>
      </fieldset>
    </FormCard>
  )
}
