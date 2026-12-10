import { getCookieSession } from "@workspace/auth/session/server"

/**
 * Renders `children` with the signed-in admin's user id, read from the
 * session cookie on the server (the browser cannot read it). It reads the
 * request: render it inside <Suspense>.
 */
export async function CurrentAdmin({
  children,
}: {
  children: (currentUserId: string | undefined) => React.ReactNode
}) {
  const session = await getCookieSession()
  return children(session?.kind === "session" ? session.userId : undefined)
}
