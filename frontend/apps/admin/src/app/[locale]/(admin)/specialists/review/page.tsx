import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { Suspense } from "react"

import { SpecialistReviewPage } from "@/features/specialists/specialist-review-page"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Specialists.review")
  return { title: t("metaTitle") }
}

export default function ReviewPage() {
  // The specialist's id is in the query, read in the browser
  return (
    <Suspense>
      <SpecialistReviewPage />
    </Suspense>
  )
}
