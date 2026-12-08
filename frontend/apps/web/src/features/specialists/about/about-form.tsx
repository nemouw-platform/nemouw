"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import type { ApiLocale, SpecialistProfileResponse } from "@workspace/api"
import { localeDirection } from "@workspace/i18n"
import { useTranslations } from "next-intl"
import * as React from "react"
import { useForm, useWatch } from "react-hook-form"

import { FormTextareaField, FormTextField } from "@/components/form/form-field"
import { SubmitButton } from "@/components/form/submit-button"
import { FormCard } from "@/features/dashboard/form-card"
import {
  ABOUT_FIELDS,
  ABOUT_MAX_LENGTH,
  createAboutSchema,
  isEmpty,
  toAboutValues,
  toWriteRequest,
  type AboutValues,
} from "@/features/specialists/about/about-schema"
import { specialistsApi } from "@/lib/api"
import { applyFieldErrors } from "@/lib/forms/api-errors"
import { useFormRequest } from "@/lib/forms/use-form-request"

interface AboutFormProps {
  /** The language this text is written in (not the page's language) */
  locale: ApiLocale
  content: SpecialistProfileResponse | undefined
  onSaved: (content: SpecialistProfileResponse) => void
  /** The language's text was deleted (all its fields were emptied) */
  onRemoved: (locale: ApiLocale) => void
}

/**
 * The public text for one language: title, headline and bio. Saving with
 * every field empty removes the language, so patients reading in it get
 * another language's text rather than an empty profile.
 */
export function AboutForm({
  locale,
  content,
  onSaved,
  onRemoved,
}: AboutFormProps) {
  const t = useTranslations("Profile.about")
  const tLanguages = useTranslations("Profile.languages")
  const tFormErrors = useTranslations("Form.errors")
  const schema = React.useMemo(
    () => createAboutSchema(tFormErrors),
    [tFormErrors]
  )
  const form = useForm<AboutValues>({
    resolver: zodResolver(schema),
    defaultValues: toAboutValues(content),
    mode: "onTouched",
  })

  const save = useFormRequest(
    async (signal, values: AboutValues) => {
      if (!isEmpty(values)) {
        return specialistsApi.saveContent(locale, toWriteRequest(values), {
          signal,
        })
      }
      await specialistsApi.removeContent(locale, { signal })
      return null
    },
    {
      onSuccess: (saved) => {
        if (saved) onSaved(saved)
        else onRemoved(locale)
        form.reset(toAboutValues(saved ?? undefined))
      },
      onError: (error) =>
        applyFieldErrors(form, error, ABOUT_FIELDS, tFormErrors),
    }
  )
  const { errors } = form.formState
  const bioLength = useWatch({ control: form.control, name: "bio" }).length
  const language = tLanguages(locale)
  // The fields are written in their own language, whatever the page's is
  const textProps = { lang: locale, dir: localeDirection(locale) }

  return (
    <FormCard
      title={t("formTitle", { language })}
      description={t("formDescription", { language })}
      onSubmit={form.handleSubmit((values) => {
        // Empty and never saved: nothing to save or remove
        if (isEmpty(values) && !content) return
        save.run(values)
      })}
      formError={save.formError}
      savedMessage={
        save.succeeded &&
        !form.formState.isDirty &&
        (content ? t("saved") : t("removed"))
      }
      submit={
        <SubmitButton
          pending={save.isPending}
          pendingLabel={t("saving")}
          size="default"
        >
          {t("save", { language })}
        </SubmitButton>
      }
    >
      <FormTextField
        id={`title-${locale}`}
        label={t("titleLabel")}
        placeholder={t("titlePlaceholder")}
        description={t("titleHint")}
        error={errors.title}
        {...textProps}
        {...form.register("title")}
      />
      <FormTextField
        id={`headline-${locale}`}
        label={t("headline")}
        placeholder={t("headlinePlaceholder")}
        description={t("headlineHint")}
        error={errors.headline}
        {...textProps}
        {...form.register("headline")}
      />
      <FormTextareaField
        id={`bio-${locale}`}
        label={t("bio")}
        placeholder={t("bioPlaceholder")}
        description={t("bioCount", {
          count: bioLength,
          max: ABOUT_MAX_LENGTH.bio,
        })}
        rows={8}
        error={errors.bio}
        {...textProps}
        {...form.register("bio")}
      />
    </FormCard>
  )
}
