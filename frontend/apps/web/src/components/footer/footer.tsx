import { Logo } from "@workspace/ui/components/logo"
import { useLocale, useTranslations } from "next-intl"

import { NAV_ITEMS } from "@/components/navbar/nav-items"
import { Link } from "@/i18n/navigation"

const LEGAL_ITEMS = [
  { label: "privacy", href: "/privacy" },
  { label: "terms", href: "/terms" },
] as const

/**
 * The public site's footer: the logo and what Nemouw is, the main sections
 * again, and the legal pages. The same for everyone, so it prerenders.
 */
export function Footer() {
  const t = useTranslations("Footer")
  const tNav = useTranslations("Navbar")
  const locale = useLocale()

  return (
    <footer className="mt-16 border-t bg-secondary/40">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-10 px-4 py-12 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-16 sm:px-6">
        <div className="col-span-2 flex max-w-xs flex-col gap-3 sm:col-span-1">
          <Link href="/" aria-label={t("home")} className="self-start">
            <Logo locale={locale === "ar" ? "ar" : "en"} className="h-14" />
          </Link>
          <p className="text-sm text-pretty text-muted-foreground">
            {t("tagline")}
          </p>
        </div>
        <FooterLinks
          title={t("explore")}
          items={NAV_ITEMS.map(({ label, href }) => ({
            href,
            label: tNav(label),
          }))}
        />
        <FooterLinks
          title={t("legal")}
          items={LEGAL_ITEMS.map(({ label, href }) => ({
            href,
            label: t(label),
          }))}
        />
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-6xl px-4 py-5 text-sm text-muted-foreground sm:px-6">
          {t("rights")}
        </p>
      </div>
    </footer>
  )
}

function FooterLinks({
  title,
  items,
}: {
  title: string
  items: readonly { href: string; label: string }[]
}) {
  return (
    <nav aria-label={title} className="flex flex-col gap-3">
      <p className="text-sm font-bold">{title}</p>
      <ul className="flex flex-col gap-2 text-sm">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
