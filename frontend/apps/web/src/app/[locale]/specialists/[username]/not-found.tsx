import { useTranslations } from "next-intl"

import { Block, Display } from "@/components/public/blocks"
import { Link } from "@/i18n/navigation"

/** An unknown username, or a specialist who is not verified (any more) */
export default function SpecialistNotFound() {
  const t = useTranslations("PublicProfile.notFound")

  return (
    <Block
      tone="soft"
      className="flex flex-col items-start gap-6 py-14 sm:py-20"
    >
      <Display as="h1" size="xl" className="max-w-3xl">
        {t("title")}
      </Display>
      <p className="max-w-xl text-lg text-pretty text-muted-foreground">
        {t("description")}
      </p>
      <Link
        href="/"
        className="inline-flex h-13 items-center rounded-full bg-foreground px-7 font-bold text-background transition-colors hover:bg-foreground/85"
      >
        {t("backHome")}
      </Link>
    </Block>
  )
}
