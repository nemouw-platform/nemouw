import { PageHeader } from "@workspace/ui/components/page-header"
import { useTranslations } from "next-intl"

import { CatalogNav } from "@/features/catalog/catalog-nav"

/** /catalog: what specialists and patients pick from, one list per tab */
export default function CatalogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const t = useTranslations("Catalog")

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      <CatalogNav />
      {children}
    </div>
  )
}
