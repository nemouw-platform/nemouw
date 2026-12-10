import {
  LocaleSwitcher,
  SignOutButton,
  ThemeButton,
} from "@workspace/auth/shell"
import { Logo } from "@workspace/ui/components/logo"
import { useLocale, useTranslations } from "next-intl"

import { Link } from "@/i18n/navigation"

/** The signed-in bar: logo home, then language, theme and log out */
export function AdminHeader() {
  const t = useTranslations("Metadata")
  const locale = useLocale()

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          aria-label={t("title")}
          className="flex items-center gap-3"
        >
          <Logo locale={locale === "ar" ? "ar" : "en"} className="h-12" />
        </Link>
        <div className="flex items-center gap-1">
          <LocaleSwitcher compact />
          <ThemeButton />
          <SignOutButton />
        </div>
      </div>
    </header>
  )
}
