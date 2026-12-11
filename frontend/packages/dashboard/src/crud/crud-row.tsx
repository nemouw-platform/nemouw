"use client"

import { Button } from "@workspace/ui/components/button"
import { PencilIcon, Trash2Icon } from "lucide-react"
import { useTranslations } from "next-intl"

import { ConfirmButton } from "../components/confirm-button"

export interface CrudRemove {
  title: string
  description: string
  onConfirm: () => Promise<void>
  /** Explains a refusal, e.g. "still in use"; null for the general message */
  errorMessage?: (error: unknown) => string | null
}

/**
 * An item in a managed list: what it is, its badges, then Edit and, when it
 * can be deleted, Delete (after asking)
 */
export function CrudRow({
  title,
  detail,
  badges,
  onEdit,
  remove,
}: {
  title: React.ReactNode
  /** A short line under the title, e.g. its code */
  detail?: React.ReactNode
  badges?: React.ReactNode
  onEdit: () => void
  remove?: CrudRemove
}) {
  const t = useTranslations("Crud")

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{title}</span>
          {badges}
        </div>
        {detail && (
          <span className="text-sm break-words text-muted-foreground">
            {detail}
          </span>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap justify-end gap-2">
        {remove && (
          <ConfirmButton
            title={remove.title}
            description={remove.description}
            confirmLabel={t("delete")}
            cancelLabel={t("cancel")}
            errorMessage={remove.errorMessage}
            onConfirm={remove.onConfirm}
          >
            <Trash2Icon data-icon="inline-start" />
            {t("delete")}
          </ConfirmButton>
        )}
        <Button variant="outline" size="sm" onClick={onEdit}>
          <PencilIcon data-icon="inline-start" />
          {t("edit")}
        </Button>
      </div>
    </div>
  )
}
