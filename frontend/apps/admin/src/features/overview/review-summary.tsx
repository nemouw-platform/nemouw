"use client"

import { generalErrorMessage } from "@workspace/auth/forms"
import { LoadError } from "@workspace/dashboard/components"
import { buttonVariants } from "@workspace/ui/components/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@workspace/ui/components/card"
import { CardHeading } from "@workspace/ui/components/card-heading"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useLoad } from "@workspace/ui/hooks/use-load"
import { ArrowRightIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { ADMIN_SECTIONS } from "@/features/shell/sections"
import { Link } from "@/i18n/navigation"
import { adminApi } from "@/lib/api"

/**
 * How many specialists wait for a decision (not verified yet, account
 * active), across syndicates, with the way to the list. One request for
 * the count: a single row per page.
 */
export function ReviewSummary() {
  const t = useTranslations("Home.review")
  const tFormErrors = useTranslations("Form.errors")
  const load = useLoad((signal) =>
    adminApi.listSpecialists(
      { verification_status: "pending", user_status: "active", page_size: 1 },
      { signal }
    )
  )

  if (load.failed) {
    return (
      <LoadError
        message={generalErrorMessage(load.error, tFormErrors)}
        onRetry={load.retry}
      />
    )
  }
  const count = load.data?.total

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardHeading>{t("title")}</CardHeading>
        {count === undefined ? (
          <Skeleton className="h-5 w-56" />
        ) : (
          <CardDescription>{t("count", { count })}</CardDescription>
        )}
      </CardHeader>
      <CardFooter className="border-t py-4">
        <Link
          href={ADMIN_SECTIONS.specialists.href}
          className={buttonVariants({ variant: "outline" })}
        >
          {t("open")}
          <ArrowRightIcon data-icon="inline-end" className="rtl:-scale-x-100" />
        </Link>
      </CardFooter>
    </Card>
  )
}
