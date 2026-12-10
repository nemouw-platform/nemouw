"use client"

import type { DocumentAccessResponse } from "@workspace/api"
import * as React from "react"

/**
 * Opens a credential's private document in a new tab, through a link that
 * lasts a few minutes (`getLink` asks for it: the specialist's own endpoint,
 * or the reviewer's). The tab opens on the click itself, so pop-up blockers
 * allow it, and is pointed at the link once it arrives.
 */
export function useDocumentLink(
  getLink: (() => Promise<DocumentAccessResponse>) | undefined
) {
  const [opening, setOpening] = React.useState(false)
  const [failed, setFailed] = React.useState(false)

  async function open() {
    if (!getLink) return
    const tab = window.open("", "_blank")
    setOpening(true)
    setFailed(false)
    try {
      const { url } = await getLink()
      if (tab && url) {
        tab.opener = null
        tab.location.href = url
      }
    } catch {
      tab?.close()
      setFailed(true)
    } finally {
      setOpening(false)
    }
  }

  return { open, opening, failed }
}
