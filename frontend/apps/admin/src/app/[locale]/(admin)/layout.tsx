import { DashboardShell } from "@workspace/dashboard/shell"
import { useTranslations } from "next-intl"

import { AdminNav } from "@/features/shell/admin-nav"
import { AdminReviewConfig } from "@/features/specialists/admin-review-config"

/** Every signed-in admin page: the bar, the section links, then the page */
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const t = useTranslations("Nav")

  return (
    <DashboardShell nav={AdminNav} navLabel={t("label")}>
      <AdminReviewConfig>{children}</AdminReviewConfig>
    </DashboardShell>
  )
}
