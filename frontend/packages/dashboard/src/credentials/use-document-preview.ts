"use client"

import type { DocumentAccessResponse } from "@workspace/api"
import * as React from "react"

/** Where a preview stands: asking for the link, showing it, or failed */
export type PreviewState =
  | { status: "closed" }
  | { status: "loading" }
  | { status: "ready"; url: string }
  | { status: "failed" }

/**
 * Opens a credential's private document in a popup. Each opening asks for
 * a fresh link (`getLink`: the specialist's own endpoint, or the
 * reviewer's), since links last only a few minutes.
 */
export function useDocumentPreview(
  getLink: (() => Promise<DocumentAccessResponse>) | undefined
) {
  const [state, setState] = React.useState<PreviewState>({ status: "closed" })
  // Only the latest opening may set the result
  const attempt = React.useRef(0)

  const load = React.useCallback(async () => {
    if (!getLink) return
    const current = ++attempt.current
    setState({ status: "loading" })
    try {
      const { url } = await getLink()
      if (current !== attempt.current) return
      setState(url ? { status: "ready", url } : { status: "failed" })
    } catch {
      if (current === attempt.current) setState({ status: "failed" })
    }
  }, [getLink])

  const close = React.useCallback(() => {
    attempt.current++
    setState({ status: "closed" })
  }, [])

  return { state, open: load, retry: load, close }
}
