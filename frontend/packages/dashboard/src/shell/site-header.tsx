import { Logo } from "@workspace/ui/components/logo"
import { Link } from "@workspace/auth/i18n/navigation"
import { useLocale, useTranslations } from "next-intl"

/**
 * The sticky top bar every page shares: the logo (a link home) at the start,
 * then whatever the page puts in it (links, settings, account actions).
 */
export function SiteHeader({ children }: { children: React.ReactNode }) {
  const t = useTranslations("Shell")
  const locale = useLocale()

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="mx-auto flex h-20 max-w-6xl items-center gap-4 px-4 sm:px-6 xl:gap-5">
        <Link href="/" aria-label={t("home")} className="shrink-0">
          <Logo locale={locale === "ar" ? "ar" : "en"} className="h-16" />
        </Link>
        {children}
      </div>
    </header>
  )
}
