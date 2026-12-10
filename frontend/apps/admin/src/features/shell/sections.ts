import { HomeIcon, UserRoundCheckIcon } from "lucide-react"

/** The admin's sections, in menu order. Paths have no locale */
export const ADMIN_SECTIONS = {
  home: { href: "/", icon: HomeIcon },
  specialists: { href: "/specialists", icon: UserRoundCheckIcon },
} as const

export type AdminSection = keyof typeof ADMIN_SECTIONS

/**
 * A specialist's review page. The id rides in the query: a dynamic segment
 * would keep the shell (its nav reads the path) from prerendering
 */
export const specialistReviewPath = (specialistId: string) =>
  `${ADMIN_SECTIONS.specialists.href}/review?id=${encodeURIComponent(specialistId)}`
