import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { SpecialistsSection } from "@/features/specialists/specialists-section"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Specialists")
  return { title: t("metaTitle") }
}

export default function SpecialistsPage() {
  return <SpecialistsSection />
}
