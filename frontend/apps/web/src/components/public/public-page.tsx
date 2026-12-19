import { cn } from "@workspace/ui/lib/utils"
import { Suspense } from "react"

import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { ClearBarAtTop } from "@/components/navbar/clear-bar-at-top"
import { SiteHeader } from "@workspace/dashboard/shell"

/**
 * A public page's frame: the site's bar, the page, then the footer, kept at
 * the bottom of the window when the page is short. With `clearBarAtTop`,
 * the bar has no background at the very top of the page, over a dark photo
 * the page opens on (the home page's hero).
 */
export function PublicPage({
  className,
  clearBarAtTop = false,
  children,
}: {
  /** For the main area, e.g. to center its content */
  className?: string
  clearBarAtTop?: boolean
  children: React.ReactNode
}) {
  // The bar reads the session cookie, known only per request
  const bar = (
    <Suspense fallback={<SiteHeader>{null}</SiteHeader>}>
      <Navbar />
    </Suspense>
  )

  return (
    <div className="flex min-h-svh flex-col">
      {clearBarAtTop ? <ClearBarAtTop>{bar}</ClearBarAtTop> : bar}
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
