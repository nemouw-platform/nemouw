import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { UsersSection } from "@/features/users/users-section"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Users")
  return { title: t("metaTitle") }
}

export default function UsersPage() {
  return <UsersSection />
}
