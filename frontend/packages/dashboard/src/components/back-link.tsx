"use client"

import { Link } from "@workspace/auth/i18n/navigation"
import { buttonVariants } from "@workspace/ui/components/button"
import { ArrowLeftIcon } from "lucide-react"

/** The way back to a list, above a record's page heading */
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className={buttonVariants({
        variant: "ghost",
        size: "sm",
        className: "-ms-2 self-start",
      })}
    >
      <ArrowLeftIcon data-icon="inline-start" className="rtl:-scale-x-100" />
      {label}
    </Link>
  )
}
