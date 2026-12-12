"use client"

import { generalErrorMessage } from "@workspace/auth/forms"
import { LoadError } from "@workspace/dashboard/components"
import { buttonVariants } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@workspace/ui/components/card"
import { CardHeading } from "@workspace/ui/components/card-heading"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useLoad } from "@workspace/ui/hooks/use-load"
import { ArrowRightIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { DASHBOARD_SECTIONS } from "@/features/dashboard/sections"
import { useSpecialist } from "@/features/specialists/me/specialist-provider"
import { Link } from "@/i18n/navigation"
import { specialistsApi } from "@/lib/api"

import { StatTiles } from "./stat-tiles"

/**
 * On the dashboard's home: the last 30 days' figures, each with the last 7
 * days', and the way to the statistics page
 */
export function PerformanceCard() {
  const t = useTranslations("Stats.overview")
  const tFormErrors = useTranslations("Form.errors")
  const { specialist } = useSpecialist()
  const load = useLoad((signal) => specialistsApi.dashboard({ signal }))
  const month = load.data?.last_30_days
  const week = load.data?.last_7_days

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardHeading>{t("title")}</CardHeading>
        <CardDescription className="text-pretty">
          {specialist.verification_status === "active"
            ? t("description")
            : t("notPublic")}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-4">
        {load.failed ? (
          <LoadError
            message={generalErrorMessage(load.error, tFormErrors)}
            onRetry={load.retry}
          />
        ) : month ? (
          <StatTiles period={month} recent={week} className="w-full" />
        ) : (
          <Skeleton className="h-28 w-full" />
        )}
        <Link
          href={DASHBOARD_SECTIONS.statistics.href}
          className={buttonVariants({ variant: "outline" })}
        >
          {t("open")}
          <ArrowRightIcon data-icon="inline-end" className="rtl:-scale-x-100" />
        </Link>
      </CardContent>
    </Card>
  )
}
