"use client"

import { isApiError } from "@workspace/api"
import { generalErrorMessage } from "@workspace/auth/forms"
import { FormAlert } from "@workspace/ui/components/form/form-alert"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useLoad } from "@workspace/ui/hooks/use-load"
import { useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import * as React from "react"

import { BackLink } from "./back-link"
import { LoadError } from "./load-error"

interface RecordPageProps<T> {
  /** The way back to the list */
  back: { href: string; label: string }
  /** Said when the link has no id, or the record does not exist */
  notFound: string
  load: (id: string, signal: AbortSignal) => Promise<T>
  /** The page, given the record and a way to show it as a save returned it */
  children: (record: T, replace: (record: T) => void) => React.ReactNode
}

/**
 * A record's page (…?id=<id>): the way back to its list, then the record
 * once loaded, or why it is not shown. Read the id in the browser, so wrap
 * the page in <Suspense>.
 */
export function RecordPage<T>({
  back,
  notFound,
  load,
  children,
}: RecordPageProps<T>) {
  const id = useSearchParams().get("id")

  return (
    <div className="flex flex-col gap-6">
      <BackLink {...back} />
      {id ? (
        <LoadedRecord key={id} id={id} notFound={notFound} load={load}>
          {children}
        </LoadedRecord>
      ) : (
        <FormAlert>{notFound}</FormAlert>
      )}
    </div>
  )
}

function LoadedRecord<T>({
  id,
  notFound,
  load,
  children,
}: Omit<RecordPageProps<T>, "back"> & { id: string }) {
  const tFormErrors = useTranslations("Form.errors")
  const result = useLoad((signal) => load(id, signal))
  // What a save returned, over what was loaded
  const [saved, setSaved] = React.useState<T>()
  const record = saved ?? result.data

  if (result.failed) {
    return isApiError(result.error) && result.error.status === 404 ? (
      <FormAlert>{notFound}</FormAlert>
    ) : (
      <LoadError
        message={generalErrorMessage(result.error, tFormErrors)}
        onRetry={result.retry}
      />
    )
  }
  if (record === undefined) {
    return (
      <div className="flex flex-col gap-6" aria-busy>
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }
  return <>{children(record, setSaved)}</>
}
