import { ResetFlow } from "@workspace/auth/reset"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ResetPassword")
  return { title: t("metaTitle") }
}

/** Opened from an email link: /reset-password#token=… */
export default function ResetPasswordPage() {
  return <ResetFlow />
}
