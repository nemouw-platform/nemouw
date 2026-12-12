import { cn } from "@workspace/ui/lib/utils"
import { Suspense } from "react"

import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { SiteHeader } from "@workspace/dashboard/shell"

/**
 * A public page's frame: the site's bar, the page, then the footer, kept at
 * the bottom of the window when the page is short
 */
export function PublicPage({
  className,
  children,
}: {
  /** For the main area, e.g. to center its content */
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col">
      {/* The bar reads the session cookie, known only per request */}
      <Suspense fallback={<SiteHeader>{null}</SiteHeader>}>
        <Navbar />
      </Suspense>
      <main
        className={cn(
          "mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10",
          className
        )}
      >
        {children}
      </main>
      <Footer />
    </div>
  )
}
