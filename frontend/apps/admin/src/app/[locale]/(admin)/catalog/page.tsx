import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { LookupSection } from "@/features/catalog/lookups/lookup-section"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Catalog.specialties")
  return { title: t("metaTitle") }
}

export default function SpecialtiesPage() {
  return <LookupSection kind="specialties" />
}
