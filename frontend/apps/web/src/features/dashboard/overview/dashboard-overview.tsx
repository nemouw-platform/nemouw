"use client"

import { useTranslations } from "next-intl"

import { PageHeader } from "@workspace/ui/components/page-header"
import { SetupChecklist } from "@/features/dashboard/overview/setup-checklist"
import { VerificationCard } from "@/features/dashboard/overview/verification-card"
import { useSpecialist } from "@/features/specialists/me/specialist-provider"
import { PerformanceCard } from "@/features/specialists/stats/performance-card"

/** The dashboard's home: verification status and what to fill in next */
export function DashboardOverview() {
  const t = useTranslations("Dashboard.overview")
  const { specialist } = useSpecialist()
  const verified = specialist.verification_status === "active"

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t("description", { username: specialist.username ?? "" })}
      />
      <VerificationCard />
      {/* Figures first once patients can find the profile, setup first until then */}
      {verified && <PerformanceCard />}
      <SetupChecklist />
      {!verified && <PerformanceCard />}
    </div>
  )
}
