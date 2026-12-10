import { PageHeader } from "@workspace/ui/components/page-header"
import type { Metadata } from "next"
import { useTranslations } from "next-intl"
import { getTranslations } from "next-intl/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Home")
  return { title: t("metaTitle") }
}

/** The admin's home once signed in; the tools arrive here next */
export default function HomePage() {
  const t = useTranslations("Home")

  return <PageHeader title={t("title")} description={t("description")} />
}
