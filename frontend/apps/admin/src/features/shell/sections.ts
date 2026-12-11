import {
  BookMarkedIcon,
  Building2Icon,
  HomeIcon,
  ShieldCheckIcon,
  UserRoundCheckIcon,
  UsersIcon,
} from "lucide-react"

/** The admin's sections, in menu order. Paths have no locale */
export const ADMIN_SECTIONS = {
  home: { href: "/", icon: HomeIcon },
  syndicates: { href: "/syndicates", icon: Building2Icon },
  specialists: { href: "/specialists", icon: UserRoundCheckIcon },
  users: { href: "/users", icon: UsersIcon },
  admins: { href: "/admins", icon: ShieldCheckIcon },
  catalog: { href: "/catalog", icon: BookMarkedIcon },
} as const

export type AdminSection = keyof typeof ADMIN_SECTIONS

/*
 * A record's page carries its id in the query: a dynamic segment would keep
 * the shell (its nav reads the path) from prerendering
 */
const withId = (path: string, id: string) =>
  `${path}?id=${encodeURIComponent(id)}`

/** A specialist's review page */
export const specialistReviewPath = (specialistId: string) =>
  withId(`${ADMIN_SECTIONS.specialists.href}/review`, specialistId)

/** A syndicate's page: its details and staff */
export const syndicatePath = (syndicateId: string) =>
  withId(`${ADMIN_SECTIONS.syndicates.href}/view`, syndicateId)

/** Every specialist of one syndicate */
export const syndicateSpecialistsPath = (syndicateId: string) =>
  `${ADMIN_SECTIONS.specialists.href}?syndicate=${encodeURIComponent(syndicateId)}`

/** An account's page: its details and whether it can log in */
export const userPath = (userId: string) =>
  withId(`${ADMIN_SECTIONS.users.href}/view`, userId)

/** An admin's page: whether they can log in */
export const adminPath = (userId: string) =>
  withId(`${ADMIN_SECTIONS.admins.href}/view`, userId)

/** The catalog's lists, one page each; specialties on the section's own */
export const CATALOG_PAGES = {
  specialties: ADMIN_SECTIONS.catalog.href,
  conditions: `${ADMIN_SECTIONS.catalog.href}/conditions`,
  countries: `${ADMIN_SECTIONS.catalog.href}/countries`,
} as const
