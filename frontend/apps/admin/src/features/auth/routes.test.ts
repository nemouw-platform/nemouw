import type { CookieSession } from "@workspace/auth/session"
import { describe, expect, it } from "vitest"

import { redirectFor } from "@/features/auth/routes"

const as = (role: "admin" | "specialist"): CookieSession => ({
  kind: "session",
  role,
  userId: "u1",
})

describe("admin redirects", () => {
  it("sends signed-out visitors to login, keeping where they were", () => {
    expect(redirectFor("/", null)).toBe("/login?next=%2F")
    expect(redirectFor("/users", null, "?page=2")).toBe(
      "/login?next=%2Fusers%3Fpage%3D2"
    )
  })

  it("lets admins in, and keeps them off the sign-in pages", () => {
    expect(redirectFor("/", as("admin"))).toBeNull()
    expect(redirectFor("/users", as("admin"))).toBeNull()
    expect(redirectFor("/login", as("admin"))).toBe("/")
    expect(redirectFor("/reset-password", as("admin"))).toBe("/")
  })

  it("treats a specialist's session as signed out", () => {
    expect(redirectFor("/", as("specialist"))).toBe("/login?next=%2F")
    expect(redirectFor("/login", as("specialist"))).toBeNull()
  })

  it("opens the sign-in pages to signed-out visitors", () => {
    expect(redirectFor("/login", null)).toBeNull()
    expect(redirectFor("/forgot-password", null)).toBeNull()
    expect(redirectFor("/reset-password", null)).toBeNull()
  })
})
