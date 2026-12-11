import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { CountriesSection } from "@/features/catalog/countries/countries-section"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Catalog.countries")
  return { title: t("metaTitle") }
}

export default function CountriesPage() {
  return <CountriesSection />
}
