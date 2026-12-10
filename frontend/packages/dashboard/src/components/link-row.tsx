"use client"

import { Link } from "@workspace/auth/i18n/navigation"
import { ChevronRightIcon } from "lucide-react"

/**
 * A list row that opens a record: a card, its content, and an arrow at the
 * end. The lists of specialists, syndicates and accounts share it.
 */
export function LinkRow({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-colors outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {children}
      <ChevronRightIcon
        aria-hidden
        className="size-4 shrink-0 text-muted-foreground rtl:-scale-x-100"
      />
    </Link>
  )
}
