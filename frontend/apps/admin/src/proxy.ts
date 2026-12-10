import { ACCESS_TOKEN_COOKIE, readAccessToken } from "@workspace/auth/session"
import { hasLocale } from "next-intl"
import createMiddleware from "next-intl/middleware"
import { NextResponse, type NextRequest } from "next/server"

import { redirectFor } from "@/features/auth/routes"

import { routing } from "./i18n/routing"

const intlProxy = createMiddleware(routing)

/**
 * 1. Auth redirects for localized paths (/en/login, /ar/users, ...): a quick
 *    check of the access cookie. The backend still authorizes every API
 *    call (admin endpoints refuse other roles); this only routes people.
 * 2. Everything else goes to next-intl, which adds the locale prefix, so the
 *    redirected request comes back here and gets step 1.
 */
export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const [, locale, ...rest] = pathname.split("/")

  if (hasLocale(routing.locales, locale)) {
    const session = readAccessToken(
      request.cookies.get(ACCESS_TOKEN_COOKIE)?.value
    )
    const target = redirectFor(`/${rest.join("/")}`, session, search)
    if (target) {
      return NextResponse.redirect(new URL(`/${locale}${target}`, request.url))
    }
  }

  return intlProxy(request)
}

export const config = {
  // Everything except Next internals, API routes and files with an extension
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
}
