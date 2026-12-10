import { PageHeader } from "@workspace/ui/components/page-header"
import type { Metadata } from "next"
import { useTranslations } from "next-intl"
import { getTranslations } from "next-intl/server"

import { ReviewSummary } from "@/features/overview/review-summary"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Home")
  return { title: t("metaTitle") }
}

/** The admin's home: what waits for them */
export default function HomePage() {
  const t = useTranslations("Home")

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      <ReviewSummary />
    </div>
  )
}
