import type { Role } from "@workspace/api"
import { describe, expect, it } from "vitest"

import { createRouteAccess, safeNextPath } from "./route-access"
import type { CookieSession } from "./session-cookie"

const session = (role: Role): CookieSession => ({
  kind: "session",
  role,
  userId: "u1",
})

describe("createRouteAccess with sessionRoles", () => {
  // The admin app: everything for admins, other roles count as signed out
  const { redirectFor } = createRouteAccess({
    rules: [
      { prefix: "/login", access: "guestOnly" },
      // Every other page (the prefix "" matches them all)
      { prefix: "", access: "protected", roles: ["admin"] },
    ],
    homePathFor: () => "/",
    sessionRoles: ["admin"],
  })

  it("lets admins in and keeps them off the login page", () => {
    expect(redirectFor("/", session("admin"))).toBeNull()
    expect(redirectFor("/users", session("admin"))).toBeNull()
    expect(redirectFor("/login", session("admin"))).toBe("/")
  })

  it("treats another role's session as signed out", () => {
    expect(redirectFor("/users", session("specialist"))).toBe(
      "/login?next=%2Fusers"
    )
    expect(redirectFor("/login", session("specialist"))).toBeNull()
  })
})

describe("createRouteAccess without a setup page", () => {
  it("sends a setupOnly page's strangers to login by default", () => {
    const { redirectFor } = createRouteAccess({
      rules: [{ prefix: "/welcome", access: "setupOnly" }],
      homePathFor: () => "/",
    })
    expect(redirectFor("/welcome", null)).toBe("/login")
    expect(redirectFor("/welcome", { kind: "setup" })).toBeNull()
  })
})

describe("safeNextPath", () => {
  it.each(["/onboarding", "/onboarding?tab=2", "/"])("accepts %s", (value) => {
    expect(safeNextPath(value)).toBe(value)
  })

  it.each([
    null,
    "",
    "onboarding",
    "//evil.com",
    "/\\evil.com",
    "https://evil.com",
    "/ok\nSet-Cookie: x",
  ])("rejects %s", (value) => {
    expect(safeNextPath(value)).toBeNull()
  })
})
