import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { Suspense } from "react"

import { UserView } from "@/features/users/user-view"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Users.view")
  return { title: t("metaTitle") }
}

export default function UserPage() {
  // The account's id is in the query, read in the browser
  return (
    <Suspense>
      <UserView />
    </Suspense>
  )
}
