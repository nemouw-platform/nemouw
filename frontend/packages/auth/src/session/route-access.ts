import type { Role } from "@workspace/api"

import type { CookieSession } from "./session-cookie"

/** Query parameter that carries the page to return to after logging in */
export const NEXT_PARAM = "next"

/** The login page, in both apps */
export const LOGIN_PATH = "/login"

export type Access =
  /** Needs a signed-in user */
  | "protected"
  /** Only for signed-out visitors (login, sign-up) */
  | "guestOnly"
  /** Sign-up's password step: needs the password-setup token */
  | "setupOnly"
  | "public"

export interface RouteRule {
  prefix: string
  access: Access
  /** For "protected": the roles allowed in; other signed-in users go to their home */
  roles?: readonly Role[]
}

export interface RouteAccessConfig {
  /** First matching prefix wins, so more specific paths come first */
  rules: readonly RouteRule[]
  /** Where a signed-in user lands (sent away from a guest page, or a page not for their role) */
  homePathFor: (role: Role) => string
  /** Where a "setupOnly" page sends visitors without the setup token */
  setupFallbackPath?: string
  /**
   * Only sessions of these roles count as signed in; others are treated as
   * signed out (the admin app ignores a specialist's session)
   */
  sessionRoles?: readonly Role[]
}

const PUBLIC: RouteRule = { prefix: "", access: "public" }

/**
 * An app's redirects from its route table: `routeAccess(path)` tells what a
 * page needs, `redirectFor(path, session, search)` where to send a visitor
 * instead (a path without locale, plus query) or null to let them through.
 * Paths have no locale and no query.
 */
export function createRouteAccess({
  rules,
  homePathFor,
  setupFallbackPath = LOGIN_PATH,
  sessionRoles,
}: RouteAccessConfig) {
  function ruleFor(path: string): RouteRule {
    return (
      rules.find(
        ({ prefix }) => path === prefix || path.startsWith(`${prefix}/`)
      ) ?? PUBLIC
    )
  }

  function routeAccess(path: string): Access {
    return ruleFor(path).access
  }

  function redirectFor(
    path: string,
    cookieSession: CookieSession | null,
    search = ""
  ): string | null {
    const otherRole =
      cookieSession?.kind === "session" &&
      sessionRoles !== undefined &&
      !sessionRoles.includes(cookieSession.role)
    const session = otherRole ? null : cookieSession
    const signedIn = session?.kind === "session"
    const rule = ruleFor(path)

    switch (rule.access) {
      case "protected":
        if (!signedIn) return loginPathFor(path + search)
        return !rule.roles || rule.roles.includes(session.role)
          ? null
          : homePathFor(session.role)
      case "guestOnly":
        return signedIn ? homePathFor(session.role) : null
      case "setupOnly":
        if (session?.kind === "setup") return null
        return signedIn ? homePathFor(session.role) : setupFallbackPath
      case "public":
        return null
    }
  }

  return { routeAccess, redirectFor }
}

function loginPathFor(next: string): string {
  return `${LOGIN_PATH}?${new URLSearchParams({ [NEXT_PARAM]: next })}`
}

/**
 * A `next` value that is safe to navigate to: a path on this site only
 * ("/onboarding"), never "//evil.com" or "https://…" (open redirect).
 */
export function safeNextPath(value: string | null | undefined): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null
  if (value.includes("\\") || /[\u0000-\u001f]/.test(value)) return null
  return value
}

/** The safe `?next=` of the current page (read at call time, browser only) */
export function nextFromLocation(): string | null {
  return safeNextPath(
    new URLSearchParams(window.location.search).get(NEXT_PARAM)
  )
}
