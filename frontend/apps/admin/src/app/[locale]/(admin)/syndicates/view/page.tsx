import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { Suspense } from "react"

import { SyndicateView } from "@/features/syndicates/syndicate-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Syndicates.view")
  return { title: t("metaTitle") }
}

export default function SyndicatePage() {
  // The syndicate's id is in the query, read in the browser
  return (
    <Suspense>
      <SyndicateView />
    </Suspense>
  )
}
