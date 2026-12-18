"use client"

import { NavList } from "@workspace/dashboard/components"
import { useTranslations } from "next-intl"

import { ADMIN_SECTIONS, type AdminSection } from "@/features/shell/sections"

/** Links to every section of the admin app */
export function AdminNav({ variant }: { variant: "sidebar" | "menu" }) {
  const t = useTranslations("Nav")
  const items = Object.entries(ADMIN_SECTIONS).map(([key, section]) => ({
    ...section,
    label: t(key as AdminSection),
  }))
  return <NavList items={items} variant={variant} />
}
