import { useTranslations } from "next-intl"

import { PublicPage } from "@/components/public/public-page"

export default function Page() {
  const t = useTranslations("HomePage")

  return (
    <PublicPage className="flex items-center justify-center">
      <p className="text-sm text-muted-foreground">{t("tagline")}</p>
    </PublicPage>
  )
}
