"use client"

import {
  Controller,
  type Control,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form"

import { Checkbox } from "@workspace/ui/components/checkbox"

/**
 * A yes/no field: a checkbox with its label beside it, both clickable,
 * e.g. "Make this my main location"
 */
export function FormCheckboxField<TValues extends FieldValues>({
  name,
  control,
  label,
  description,
}: {
  name: FieldPathByValue<TValues, boolean>
  control: Control<TValues>
  label: React.ReactNode
  /** A line under the label */
  description?: React.ReactNode
}) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <label className="flex w-fit cursor-pointer items-start gap-2.5 text-sm">
          <Checkbox
            className="mt-0.5"
            checked={field.value}
            onCheckedChange={(checked) => field.onChange(checked === true)}
          />
          <span className="flex flex-col gap-0.5">
            {label}
            {description && (
              <span className="text-muted-foreground">{description}</span>
            )}
          </span>
        </label>
      )}
    />
  )
}
