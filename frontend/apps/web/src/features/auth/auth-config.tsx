"use client"

import { AuthConfigProvider } from "@workspace/auth/config"

import { loginDestination } from "@/features/auth/login/login-destination"
import { authApi } from "@/lib/api"

/** What the shared sign-in screens need from this app */
export function WebAuthConfig({ children }: { children: React.ReactNode }) {
  return (
    <AuthConfigProvider
      api={authApi}
      loginDestination={loginDestination}
      verifyEmailPath="/signup/verify"
    >
      {children}
    </AuthConfigProvider>
  )
}
