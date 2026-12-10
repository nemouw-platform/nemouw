"use client"

import type { CredentialResponse } from "@workspace/api"
import { useLoad } from "@workspace/ui/hooks/use-load"
import * as React from "react"

import { credentialsApi } from "@/lib/api"

/**
 * The specialist's credentials, loaded once. `saved` puts in what a create
 * or edit returned (new ones first); `removed` drops a withdrawn one.
 */
export function useCredentials() {
  const [credentials, setCredentials] = React.useState<CredentialResponse[]>([])
  const { isLoading, failed, error, retry } = useLoad(
    (signal) => credentialsApi.list({ signal }),
    { onSuccess: setCredentials }
  )

  const saved = React.useCallback((credential: CredentialResponse) => {
    setCredentials((list) =>
      list.some(({ id }) => id === credential.id)
        ? list.map((item) => (item.id === credential.id ? credential : item))
        : [credential, ...list]
    )
  }, [])

  const removed = React.useCallback((id: string) => {
    setCredentials((list) => list.filter((item) => item.id !== id))
  }, [])

  return { credentials, isLoading, failed, error, retry, saved, removed }
}
