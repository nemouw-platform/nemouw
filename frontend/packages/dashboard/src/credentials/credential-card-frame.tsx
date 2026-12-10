"use client"

import type { CredentialResponse, DocumentAccessResponse } from "@workspace/api"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@workspace/ui/components/card"
import { CardHeading } from "@workspace/ui/components/card-heading"
import { FileTypeIcon } from "@workspace/ui/components/file-type-icon"
import { FormAlert } from "@workspace/ui/components/form/form-alert"
import { StatusBadge } from "@workspace/ui/components/status-badge"
import { EyeIcon } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"

import { DocumentPreviewDialog } from "./document-preview-dialog"
import { useDocumentPreview } from "./use-document-preview"

interface CredentialCardFrameProps {
  credential: CredentialResponse
  /** Under the header, e.g. why it was rejected */
  notice?: React.ReactNode
  /** Fetches a short-lived link to the document; adds "View document", which shows it in a popup */
  getDocumentLink?: () => Promise<DocumentAccessResponse>
  /** The actions after "View document" */
  children?: React.ReactNode
}

/**
 * One credential as a card: what it is, where its review stands, its
 * document, and the actions of whoever is looking (its specialist, or a
 * reviewer)
 */
export function CredentialCardFrame({
  credential,
  notice,
  getDocumentLink,
  children,
}: CredentialCardFrameProps) {
  const t = useTranslations("CredentialCard")
  const format = useFormatter()
  const preview = useDocumentPreview(getDocumentLink)
  const status = credential.verification_status ?? "pending"
  // Date-only values: read and shown as calendar days, whatever the time zone
  const day = (value: string) =>
    format.dateTime(new Date(value), { dateStyle: "medium", timeZone: "UTC" })

  const facts = [
    credential.credential_number &&
      t("number", { number: credential.credential_number }),
    credential.issue_date && t("issued", { date: day(credential.issue_date) }),
    credential.expiry_date &&
      t("expires", { date: day(credential.expiry_date) }),
  ].filter(Boolean)

  return (
    <Card className="[--card-spacing:--spacing(5)]">
      <CardHeader>
        <div className="flex items-start gap-3">
          <FileTypeIcon
            mimeType={credential.document?.mime_type ?? "application/pdf"}
          />
          <div className="flex min-w-0 flex-col gap-1">
            <CardHeading>{credential.title}</CardHeading>
            <CardDescription>
              {[
                credential.credential_type &&
                  t(`types.${credential.credential_type}`),
                credential.issuing_organization,
              ]
                .filter(Boolean)
                .join(" · ")}
            </CardDescription>
            {facts.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {facts.join(" · ")}
              </p>
            )}
          </div>
        </div>
        <CardAction>
          <StatusBadge status={status}>{t(`status.${status}`)}</StatusBadge>
        </CardAction>
      </CardHeader>

      {notice && (
        <CardContent>
          <FormAlert>{notice}</FormAlert>
        </CardContent>
      )}

      <CardFooter className="flex-wrap justify-end gap-2 py-3">
        {credential.document && getDocumentLink && (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void preview.open()}
            >
              <EyeIcon data-icon="inline-start" />
              {t("view")}
            </Button>
            <DocumentPreviewDialog
              state={preview.state}
              mimeType={credential.document.mime_type ?? "application/pdf"}
              title={credential.title ?? t("view")}
              onRetry={() => void preview.retry()}
              onClose={preview.close}
            />
          </>
        )}
        {children}
      </CardFooter>
    </Card>
  )
}
