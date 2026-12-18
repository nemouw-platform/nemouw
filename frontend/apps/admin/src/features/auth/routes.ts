import { createRouteAccess } from "@workspace/auth/session"

/** Where an admin lands: the dashboard's home */
export const HOME_PATH = "/"

/**
 * Who may open which page, for the proxy's redirects: the sign-in pages for
 * signed-out visitors, everything else for admins only. Another role's
 * session (a specialist signed in on the public site) counts as signed out.
 */
export const { routeAccess, redirectFor } = createRouteAccess({
  rules: [
    { prefix: "/login", access: "guestOnly" },
    { prefix: "/forgot-password", access: "guestOnly" },
    { prefix: "/reset-password", access: "guestOnly" },
    // Every other page (the prefix "" matches them all)
    { prefix: "", access: "protected", roles: ["admin"] },
  ],
  homePathFor: () => HOME_PATH,
  sessionRoles: ["admin"],
})

/** The sign-in pages: an ended session stays on them */
export function isGuestPath(path: string): boolean {
  return routeAccess(path) === "guestOnly"
}
