import type { Metadata } from "next"
import { NextIntlClientProvider } from "next-intl"
import { getLocale, getTranslations } from "next-intl/server"
import NextTopLoader from "nextjs-toploader"

import "@workspace/ui/globals.css"
import { localeDirection } from "@workspace/i18n"
import { cn } from "@workspace/ui/lib/utils"

import { ThemeProvider } from "@workspace/ui/components/theme-provider"
import { WebAuthConfig } from "@/features/auth/auth-config"
import { routing } from "@/i18n/routing"
import { fontClassNames } from "@/lib/fonts"

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata")
  return {
    // Pages set their own title; the brand follows it ("Sign up · Nemouw")
    title: { default: t("title"), template: `%s · ${t("title")}` },
    description: t("description"),
  }
}

export default async function LocaleLayout({
  children,
}: LayoutProps<"/[locale]">) {
  const locale = await getLocale()

  return (
    <html
      lang={locale}
      dir={localeDirection(locale)}
      suppressHydrationWarning
      // In-page links (a legal page's sections) glide, unless the visitor
      // asks for less motion; the attribute keeps page changes instant
      data-scroll-behavior="smooth"
      className={cn(
        "font-sans antialiased motion-safe:scroll-smooth",
        fontClassNames(locale)
      )}
    >
      <body>
        {/* A thin bar across the top while a link's page loads; the
            theme's primary, so it follows light and dark mode */}
        <NextTopLoader
          color="var(--primary)"
          height={3}
          showSpinner={false}
          shadow={false}
        />
        <NextIntlClientProvider>
          <ThemeProvider>
            <WebAuthConfig>{children}</WebAuthConfig>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
