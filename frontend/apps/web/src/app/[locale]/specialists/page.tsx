import type { Locale } from "@workspace/i18n"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { Suspense } from "react"

import { Navbar } from "@/components/navbar"
import { SiteHeader } from "@workspace/dashboard/shell"
import { readFilters } from "@/features/discovery/search/search-params"
import { SearchSkeleton } from "@/features/discovery/search/search-skeleton"
import { SearchView } from "@/features/discovery/search/search-view"

type Props = PageProps<"/[locale]/specialists">

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Search")
  return { title: t("metaTitle"), description: t("description") }
}

/** /specialists: find a verified specialist */
export default function SearchPage({ params, searchParams }: Props) {
  return (
    <>
      <Suspense fallback={<SiteHeader>{null}</SiteHeader>}>
        <Navbar />
      </Suspense>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <Suspense fallback={<SearchSkeleton />}>
          <Search params={params} searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  )
}

async function Search({ params, searchParams }: Props) {
  const [{ locale }, query] = await Promise.all([params, searchParams])
  return <SearchView filters={readFilters(query)} locale={locale as Locale} />
}
