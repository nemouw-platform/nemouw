"use client"

import { NavList } from "@workspace/dashboard/components"
import { GlobeIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { CATALOG_PAGES } from "@/features/shell/sections"

import { LOOKUP_KINDS } from "./lookups/lookup-kinds"

const ICONS = {
  specialties: LOOKUP_KINDS.specialties.icon,
  conditions: LOOKUP_KINDS.conditions.icon,
  countries: GlobeIcon,
}

/** Tabs over the catalog's lists */
export function CatalogNav() {
  const t = useTranslations("Catalog")
  const items = (
    Object.keys(CATALOG_PAGES) as (keyof typeof CATALOG_PAGES)[]
  ).map((page) => ({
    href: CATALOG_PAGES[page],
    label: t(`tabs.${page}`),
    icon: ICONS[page],
  }))
  return (
    <nav aria-label={t("navLabel")}>
      <NavList items={items} variant="tabs" />
    </nav>
  )
}
