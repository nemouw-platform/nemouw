"use client"

import { AuthConfigProvider } from "@workspace/auth/config"
import { nextFromLocation } from "@workspace/auth/session"

import { HOME_PATH } from "@/features/auth/routes"
import { authApi } from "@/lib/api"

/** After logging in: back to the page the proxy sent the admin away from */
async function loginDestination(): Promise<string> {
  return nextFromLocation() ?? HOME_PATH
}

/** What the shared sign-in screens need from this app: admins only */
export function AdminAuthConfig({ children }: { children: React.ReactNode }) {
  return (
    <AuthConfigProvider
      api={authApi}
      loginDestination={loginDestination}
      allowedRoles={ADMIN_ONLY}
    >
      {children}
    </AuthConfigProvider>
  )
}

const ADMIN_ONLY = ["admin"] as const
