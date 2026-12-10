import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { SyndicatesSection } from "@/features/syndicates/syndicates-section"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Syndicates")
  return { title: t("metaTitle") }
}

export default function SyndicatesPage() {
  return <SyndicatesSection />
}
