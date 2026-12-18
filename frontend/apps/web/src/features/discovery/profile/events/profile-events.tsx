"use client"

import type { AnalyticsEventType } from "@workspace/api"
import * as React from "react"

import { discoveryApi } from "@/lib/api"

import { browserStorage, visitorId } from "./visitor-id"

type RecordEvent = (type: AnalyticsEventType) => void

const RecordEventContext = React.createContext<RecordEvent>(() => {})

/**
 * Counts what visitors do on a specialist's public page, for the
 * specialist's statistics: one view when the page opens, and each tap on
 * WhatsApp (`useRecordEvent`). Never in the visitor's way: a failure is
 * ignored.
 */
export function ProfileEvents({
  username,
  children,
}: {
  username: string
  children: React.ReactNode
}) {
  const record = React.useCallback<RecordEvent>(
    (type) => {
      const visitor = visitorId(browserStorage())
      discoveryApi
        .recordEvent(username, {
          event_type: type,
          ...(visitor && { visitor_id: visitor }),
        })
        .catch(() => {})
    },
    [username]
  )

  // Once per profile opened (effects run twice in development)
  const viewed = React.useRef<string | null>(null)
  React.useEffect(() => {
    if (viewed.current === username) return
    viewed.current = username
    record("profile_view")
  }, [username, record])

  return <RecordEventContext value={record}>{children}</RecordEventContext>
}

/** Counts a visitor action on the profile being shown */
export function useRecordEvent(): RecordEvent {
  return React.use(RecordEventContext)
}
