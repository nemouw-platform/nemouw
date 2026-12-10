import { createRouteAccess } from "@workspace/auth/session"

import { homePathFor } from "@/features/auth/lib/constants"

/**
 * Who may open which page, for the proxy's redirects. A new protected page
 * is one line here; the first matching prefix wins, so more specific paths
 * come first.
 */
export const { routeAccess, redirectFor } = createRouteAccess({
  rules: [
    { prefix: "/signup/password", access: "setupOnly" },
    { prefix: "/signup", access: "guestOnly" },
    { prefix: "/login", access: "guestOnly" },
    { prefix: "/forgot-password", access: "guestOnly" },
    { prefix: "/reset-password", access: "guestOnly" },
    { prefix: "/onboarding", access: "protected", roles: ["specialist"] },
    { prefix: "/dashboard", access: "protected", roles: ["specialist"] },
    { prefix: "/syndicate", access: "protected", roles: ["syndicate_staff"] },
  ],
  homePathFor,
  setupFallbackPath: "/signup",
})

/** Login, sign-up and the like: an ended session stays on them */
export function isGuestPath(path: string): boolean {
  return routeAccess(path) === "guestOnly"
}
