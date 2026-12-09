import { useTranslations } from "next-intl"

import { NotFoundPage } from "@/components/public/not-found-block"

/** An unknown username, or a specialist who is not verified (any more) */
export default function SpecialistNotFound() {
  const t = useTranslations("PublicProfile.notFound")

  return (
    <NotFoundPage
      title={t("title")}
      description={t("description")}
      backHome={t("backHome")}
    />
  )
}
