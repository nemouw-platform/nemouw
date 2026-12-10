import { Suspense } from "react"

import { Navbar } from "@/components/navbar"
import { Block, Display } from "@/components/public/blocks"
import { SiteHeader } from "@workspace/dashboard/shell"
import { Link } from "@/i18n/navigation"

interface NotFoundTexts {
  title: string
  description: string
  /** The home link's label */
  backHome: string
}

/**
 * A whole not-found page: the site's bar, then the block. Next shows a
 * not-found file instead of the page, bar included, so each brings its own.
 */
export function NotFoundPage(texts: NotFoundTexts) {
  return (
    <>
      {/* The bar reads the path, which is only known per request here */}
      <Suspense fallback={<SiteHeader>{null}</SiteHeader>}>
        <Navbar />
      </Suspense>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <NotFoundBlock {...texts} />
      </main>
    </>
  )
}

/**
 * A "not found" message: what is missing, why, and the way home. Every
 * not-found page shows it, so they all look the same.
 */
function NotFoundBlock({ title, description, backHome }: NotFoundTexts) {
  return (
    <Block
      tone="soft"
      className="m-auto mt-24 flex flex-col items-center gap-6 py-14 text-center sm:py-20 md:container"
    >
      <Display as="h1" size="xl" className="max-w-3xl">
        {title}
      </Display>
      <p className="max-w-xl text-lg text-pretty text-muted-foreground">
        {description}
      </p>
      <Link
        href="/"
        className="inline-flex h-13 items-center rounded-full bg-foreground px-7 font-bold text-background transition-colors hover:bg-foreground/85"
      >
        {backHome}
      </Link>
    </Block>
  )
}
