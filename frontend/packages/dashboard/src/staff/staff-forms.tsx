"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { isApiError, type SyndicateStaffResponse } from "@workspace/api"
import { useTranslations } from "next-intl"
import * as React from "react"
import { useForm } from "react-hook-form"

import { applyFieldErrors, useFormRequest } from "@workspace/auth/forms"
import { FormCard } from "@workspace/ui/components/form/form-card"
import { FormTextField } from "@workspace/ui/components/form/form-field"
import { SubmitButton } from "@workspace/ui/components/form/submit-button"

import { useDashboardConfig } from "../config"
import {
  createEmailSchema,
  createInviteSchema,
  createTitleSchema,
  EMPTY_INVITE,
  STAFF_FIELDS,
  toInviteRequest,
  type InviteValues,
} from "./staff-schema"

interface StaffFormProps {
  syndicateId: string
  onSaved: (member: SyndicateStaffResponse) => void
  onCancel: () => void
}

/**
 * Invites someone to the staff: they get an email with a link to set their
 * password (valid 24 hours), and can review once they have
 */
export function InviteForm({ syndicateId, onSaved, onCancel }: StaffFormProps) {
  const t = useTranslations("Staff.form")
  const tFormErrors = useTranslations("Form.errors")
  const schema = React.useMemo(
    () =>
      createInviteSchema(
        {
          first_name: t("firstName"),
          last_name: t("lastName"),
          email: t("email"),
          title: t("title"),
        },
        tFormErrors
      ),
    [t, tFormErrors]
  )
  const form = useForm<InviteValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_INVITE,
    mode: "onTouched",
  })
  const { syndicates } = useDashboardConfig()
  const save = useFormRequest(
    (signal, values: InviteValues) =>
      syndicates.inviteStaff(syndicateId, toInviteRequest(values), {
        signal,
      }),
    {
      onSuccess: onSaved,
      onError: (error) => {
        if (isApiError(error) && error.code === "EMAIL_TAKEN") {
          form.setError(
            "email",
            { message: t("emailTaken") },
            { shouldFocus: true }
          )
          return true
        }
        return applyFieldErrors(form, error, STAFF_FIELDS, tFormErrors)
      },
    }
  )
  const { errors } = form.formState

  return (
    <FormCard
      title={t("inviteTitle")}
      description={t("inviteDescription")}
      onSubmit={form.handleSubmit((values) => save.run(values))}
      formError={save.formError}
      cancel={{ label: t("cancel"), onClick: onCancel }}
      submit={
        <SubmitButton
          pending={save.isPending}
          pendingLabel={t("sending")}
          size="default"
        >
          {t("invite")}
        </SubmitButton>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FormTextField
          id="first_name"
          required
          autoComplete="off"
          label={t("firstName")}
          placeholder={t("firstNamePlaceholder")}
          error={errors.first_name}
          {...form.register("first_name")}
        />
        <FormTextField
          id="last_name"
          required
          autoComplete="off"
          label={t("lastName")}
          placeholder={t("lastNamePlaceholder")}
          error={errors.last_name}
          {...form.register("last_name")}
        />
        <FormTextField
          id="email"
          type="email"
          dir="ltr"
          required
          autoComplete="off"
          label={t("email")}
          placeholder={t("emailPlaceholder")}
          description={t("emailHint")}
          error={errors.email}
          {...form.register("email")}
        />
        <FormTextField
          id="title"
          required
          label={t("title")}
          placeholder={t("titlePlaceholder")}
          error={errors.title}
          {...form.register("title")}
        />
      </div>
    </FormCard>
  )
}

/** Changes a staff member's title, e.g. after a promotion */
export function TitleForm({
  syndicateId,
  member,
  onSaved,
  onCancel,
}: StaffFormProps & { member: SyndicateStaffResponse }) {
  const t = useTranslations("Staff.form")
  const tFormErrors = useTranslations("Form.errors")
  const schema = React.useMemo(
    () => createTitleSchema(t("title"), tFormErrors),
    [t, tFormErrors]
  )
  const form = useForm<{ title: string }>({
    resolver: zodResolver(schema),
    defaultValues: { title: member.title ?? "" },
    mode: "onTouched",
  })
  const { syndicates } = useDashboardConfig()
  const save = useFormRequest(
    (signal, title: string) =>
      syndicates.updateStaff(syndicateId, member.id ?? "", title, {
        signal,
      }),
    {
      onSuccess: onSaved,
      onError: (error) => applyFieldErrors(form, error, ["title"], tFormErrors),
    }
  )

  return (
    <FormCard
      title={t("editTitle")}
      description={t("editDescription", { name: staffName(member) })}
      onSubmit={form.handleSubmit(({ title }) => save.run(title))}
      formError={save.formError}
      cancel={{ label: t("cancel"), onClick: onCancel }}
      submit={
        <SubmitButton
          pending={save.isPending}
          pendingLabel={t("saving")}
          size="default"
        >
          {t("save")}
        </SubmitButton>
      }
    >
      <FormTextField
        id={`title-${member.id}`}
        required
        label={t("title")}
        placeholder={t("titlePlaceholder")}
        error={form.formState.errors.title}
        {...form.register("title")}
      />
    </FormCard>
  )
}

/** The name on a staff row, "First Last" */
export function staffName(member: SyndicateStaffResponse): string {
  return `${member.user?.first_name ?? ""} ${member.user?.last_name ?? ""}`.trim()
}

/**
 * Fixes the email of an invite not accepted yet (a typo), and sends the
 * invite again to the new address. Admins only.
 */
export function EmailForm({
  syndicateId,
  member,
  onSaved,
  onCancel,
}: StaffFormProps & { member: SyndicateStaffResponse }) {
  const t = useTranslations("Staff.form")
  const tFormErrors = useTranslations("Form.errors")
  const schema = React.useMemo(
    () => createEmailSchema(t("email"), tFormErrors),
    [t, tFormErrors]
  )
  const form = useForm<{ email: string }>({
    resolver: zodResolver(schema),
    defaultValues: { email: member.user?.email ?? "" },
    mode: "onTouched",
  })
  const { syndicates } = useDashboardConfig()
  const save = useFormRequest(
    (signal, email: string) =>
      syndicates.changeStaffEmail(syndicateId, member.id ?? "", email, {
        signal,
      }),
    {
      onSuccess: onSaved,
      onError: (error) => {
        if (isApiError(error) && error.code === "EMAIL_TAKEN") {
          form.setError(
            "email",
            { message: t("emailTaken") },
            { shouldFocus: true }
          )
          return true
        }
        if (isApiError(error) && error.code === "ACCOUNT_ALREADY_ACTIVE") {
          form.setError(
            "email",
            { message: t("alreadyActive") },
            { shouldFocus: true }
          )
          return true
        }
        return applyFieldErrors(form, error, ["email"], tFormErrors)
      },
    }
  )

  return (
    <FormCard
      title={t("emailTitle")}
      description={t("emailDescription", { name: staffName(member) })}
      onSubmit={form.handleSubmit(({ email }) => save.run(email))}
      formError={save.formError}
      cancel={{ label: t("cancel"), onClick: onCancel }}
      submit={
        <SubmitButton
          pending={save.isPending}
          pendingLabel={t("sending")}
          size="default"
        >
          {t("resend")}
        </SubmitButton>
      }
    >
      <FormTextField
        id={`email-${member.id}`}
        type="email"
        dir="ltr"
        required
        autoComplete="off"
        label={t("email")}
        placeholder={t("emailPlaceholder")}
        error={form.formState.errors.email}
        {...form.register("email")}
      />
    </FormCard>
  )
}
