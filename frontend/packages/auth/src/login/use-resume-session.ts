"use client"

import * as React from "react"

import { isAllowedRole, useAuthConfig } from "../config"
import { useRouter } from "../i18n/navigation"

/**
 * Auto-login for returning users. The browser drops the 15-minute access
 * cookie, so the proxy sends them to the login page, but the 90-day refresh
 * cookie (which only the API sees) may still be valid: try it once, quietly,
 * and move on if it works. No session, or one of a role this app does not
 * take: nothing happens, the form stays.
 */
export function useResumeSession() {
  const router = useRouter()
  const config = useAuthConfig()

  React.useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    config.api
      .refresh({ signal })
      .then((session) =>
        isAllowedRole(config, session.role)
          ? config.loginDestination(session.role, signal)
          : null
      )
      .then((destination) => destination && router.replace(destination))
      .catch(() => undefined) // signed out: show the login form
    return () => controller.abort()
  }, [config, router])
}
