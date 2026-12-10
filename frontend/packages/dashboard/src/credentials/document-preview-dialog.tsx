"use client"

import { buttonVariants } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ExternalLinkIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import * as React from "react"

import { LoadError } from "../components/load-error"
import type { PreviewState } from "./use-document-preview"

interface DocumentPreviewDialogProps {
  state: PreviewState
  /** The document's type: images show as a picture, PDFs in the browser's viewer */
  mimeType: string
  /** What it is, e.g. the credential's title */
  title: string
  onRetry: () => void
  onClose: () => void
}

/**
 * A credential's document in a popup, on top of the page: a picture, or a
 * PDF in the browser's own viewer. "Open in a new tab" for a larger view.
 */
export function DocumentPreviewDialog({
  state,
  mimeType,
  title,
  onRetry,
  onClose,
}: DocumentPreviewDialogProps) {
  const t = useTranslations("CredentialCard.preview")
  const tCommon = useTranslations("Common")
  const isImage = mimeType.startsWith("image/")
  // The link whose picture failed to load: its file is gone from storage
  const [missingUrl, setMissingUrl] = React.useState<string | null>(null)
  const url = state.status === "ready" ? state.url : null
  const missing = url !== null && url === missingUrl

  return (
    <Dialog
      open={state.status !== "closed"}
      onOpenChange={(next) => !next && onClose()}
    >
      <DialogContent
        closeLabel={tCommon("close")}
        className="flex max-h-[calc(100svh-2rem)] flex-col gap-0 p-0 sm:max-w-4xl"
      >
        <DialogHeader className="border-b p-5 pe-12">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {isImage ? t("image") : t("pdf")}
          </DialogDescription>
        </DialogHeader>
        <div className="flex min-h-0 flex-1 flex-col bg-muted/40 p-4">
          {state.status === "loading" && (
            <Skeleton className="h-[70svh] w-full rounded-lg" />
          )}
          {state.status === "failed" && (
            <LoadError message={t("failed")} onRetry={onRetry} />
          )}
          {missing && (
            <p className="p-6 text-center text-sm text-pretty">
              {t("missing")}
            </p>
          )}
          {state.status === "ready" &&
            !missing &&
            (isImage ? (
              // A short-lived private link, not something next/image can optimize
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={state.url}
                alt={title}
                onError={() => setMissingUrl(state.url)}
                className="mx-auto max-h-[70svh] w-auto rounded-lg object-contain"
              />
            ) : (
              <iframe
                src={state.url}
                title={title}
                className="h-[70svh] w-full rounded-lg bg-background ring-1 ring-foreground/10"
              />
            ))}
        </div>
        {state.status === "ready" && !missing && (
          <DialogFooter className="m-0 px-5 py-4">
            <a
              href={state.url}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outline" })}
            >
              <ExternalLinkIcon data-icon="inline-start" />
              {t("openInTab")}
            </a>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
