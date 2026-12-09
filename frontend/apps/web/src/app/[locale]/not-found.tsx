import { useTranslations } from "next-intl"

import { NotFoundPage } from "@/components/public/not-found-block"

/** Any unknown page */
export default function NotFound() {
  const t = useTranslations("NotFound")

  return (
    <NotFoundPage
      title={t("title")}
      description={t("description")}
      backHome={t("backHome")}
    />
  )
}
