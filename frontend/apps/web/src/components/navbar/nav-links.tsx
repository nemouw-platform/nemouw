"use client"

import { useTranslations } from "next-intl"

import { NavList } from "@workspace/dashboard/components"
import { NAV_ITEMS } from "@/components/navbar/nav-items"

interface NavLinksProps {
  variant: "bar" | "menu"
  className?: string
}

/** The public site's main links, for the bar and the drawer */
export function NavLinks({ variant, className }: NavLinksProps) {
  const t = useTranslations("Navbar")
  const items = NAV_ITEMS.map(({ label, href }) => ({ href, label: t(label) }))

  return <NavList items={items} variant={variant} className={className} />
}
