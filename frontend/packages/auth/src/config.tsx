"use client"

import type { AuthApi, Role } from "@workspace/api"
import * as React from "react"

/** What the shared sign-in screens need from the app that shows them */
export interface AuthConfig {
  /** The app's auth endpoints (its client refreshes and ends sessions) */
  api: AuthApi
  /**
   * Where a user goes right after logging in or resuming a session, as a
   * path without locale. Use `nextFromLocation()` to honour `?next=`.
   */
  loginDestination: (role: Role, signal?: AbortSignal) => Promise<string>
  /**
   * Where "Get a code" leads when the login finds an unconfirmed email
   * (the sign-up's code step). Without it the message shows no link.
   */
  verifyEmailPath?: string
  /**
   * The roles that may sign in here (the admin app: admins only). Another
   * role's login is signed out again and told so. Omit to allow every role.
   */
  allowedRoles?: readonly Role[]
}

const AuthConfigContext = React.createContext<AuthConfig | null>(null)

/** Gives the shared sign-in screens the app's config; put it in the root layout */
export function AuthConfigProvider({
  children,
  ...config
}: AuthConfig & { children: React.ReactNode }) {
  const { api, loginDestination, verifyEmailPath, allowedRoles } = config
  const value = React.useMemo(
    () => ({ api, loginDestination, verifyEmailPath, allowedRoles }),
    [api, loginDestination, verifyEmailPath, allowedRoles]
  )
  return (
    <AuthConfigContext.Provider value={value}>
      {children}
    </AuthConfigContext.Provider>
  )
}

/** Whether this app lets the role sign in (see `allowedRoles`) */
export function isAllowedRole(config: AuthConfig, role: Role): boolean {
  return !config.allowedRoles || config.allowedRoles.includes(role)
}

export function useAuthConfig(): AuthConfig {
  const config = React.useContext(AuthConfigContext)
  if (!config) {
    throw new Error("useAuthConfig needs an <AuthConfigProvider> above it")
  }
  return config
}
