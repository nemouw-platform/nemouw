"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import {
  applyCodeErrors,
  applyFieldErrors,
  useFormRequest,
} from "@workspace/auth/forms"
import type { CrudFormProps } from "@workspace/dashboard/crud"
import { FormCard } from "@workspace/ui/components/form/form-card"
import { FormCheckboxField } from "@workspace/ui/components/form/form-checkbox-field"
import {
  FormTextareaField,
  FormTextField,
} from "@workspace/ui/components/form/form-field"
import { SubmitButton } from "@workspace/ui/components/form/submit-button"
import { useTranslations } from "next-intl"
import * as React from "react"
import { useForm } from "react-hook-form"

import { LOOKUP_KINDS, type LookupKindName } from "./lookup-kinds"
import {
  createLookupSchema,
  LOOKUP_FIELDS,
  toLookupRequest,
  toLookupValues,
  type Lookup,
  type LookupValues,
} from "./lookup-schema"

/** Adds a specialty or condition, or changes one (its code included) */
export function LookupForm({
  kind,
  item,
  onSaved,
  onCancel,
}: CrudFormProps<Lookup> & { kind: LookupKindName }) {
  const t = useTranslations("Catalog.lookupForm")
  const tKind = useTranslations(`Catalog.${kind}`)
  const tFormErrors = useTranslations("Form.errors")
  const { create, update, codeTakenError } = LOOKUP_KINDS[kind]
  const schema = React.useMemo(
    () =>
      createLookupSchema(
        { code: t("code"), name: t("name"), label: t("label") },
        tFormErrors,
        { codeFormat: t("codeFormat") }
      ),
    [t, tFormErrors]
  )
  const form = useForm<LookupValues>({
    resolver: zodResolver(schema),
    defaultValues: toLookupValues(item),
    mode: "onTouched",
  })
  const save = useFormRequest(
    (signal, values: LookupValues) => {
      const body = toLookupRequest(values)
      return item?.id
        ? update(item.id, body, { signal })
        : create(body, { signal })
    },
    {
      onSuccess: onSaved,
      onError: (error) =>
        applyCodeErrors(form, error, {
          [codeTakenError]: { field: "code", message: t("codeTaken") },
        }) || applyFieldErrors(form, error, LOOKUP_FIELDS, tFormErrors),
    }
  )
  const { errors } = form.formState

  return (
    <FormCard
      title={item ? tKind("editTitle") : tKind("createTitle")}
      description={tKind("formDescription")}
      onSubmit={form.handleSubmit((values) => save.run(values))}
      formError={save.formError}
      cancel={{ label: t("cancel"), onClick: onCancel }}
      submit={
        <SubmitButton
          pending={save.isPending}
          pendingLabel={t("saving")}
          size="default"
        >
          {item ? t("save") : t("create")}
        </SubmitButton>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FormTextField
          id="code"
          dir="ltr"
          required
          autoComplete="off"
          label={t("code")}
          placeholder={tKind("codePlaceholder")}
          description={t("codeHint")}
          error={errors.code}
          {...form.register("code")}
        />
        <FormTextField
          id="name"
          dir="ltr"
          required
          autoComplete="off"
          label={t("name")}
          placeholder={tKind("namePlaceholder")}
          description={t("nameHint")}
          error={errors.name}
          {...form.register("name")}
        />
      </div>
      <div className="flex flex-col gap-5 border-t pt-5">
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-medium">{t("labels")}</h3>
          <p className="text-sm text-pretty text-muted-foreground">
            {t("labelsHint")}
          </p>
        </div>
        <FormTextField
          id="label"
          dir="ltr"
          lang="en"
          required
          autoComplete="off"
          label={t("label")}
          placeholder={tKind("labelPlaceholder")}
          error={errors.label}
          {...form.register("label")}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <FormTextField
            id="label_fr"
            dir="ltr"
            lang="fr"
            autoComplete="off"
            label={t("labelFr")}
            placeholder={tKind("labelFrPlaceholder")}
            error={errors.label_fr}
            {...form.register("label_fr")}
          />
          <FormTextField
            id="label_ar"
            dir="rtl"
            lang="ar"
            autoComplete="off"
            label={t("labelAr")}
            placeholder={tKind("labelArPlaceholder")}
            error={errors.label_ar}
            {...form.register("label_ar")}
          />
        </div>
        <FormTextareaField
          id="description"
          label={t("description")}
          placeholder={t("descriptionPlaceholder")}
          error={errors.description}
          className="min-h-24"
          {...form.register("description")}
        />
      </div>
      <FormCheckboxField
        name="is_active"
        control={form.control}
        label={t("active")}
        description={tKind("activeHint")}
      />
    </FormCard>
  )
}
