import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { Suspense } from "react"

import { AdminView } from "@/features/admins/admin-view"
import { CurrentAdmin } from "@/features/admins/current-admin"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admins.view")
  return { title: t("metaTitle") }
}

export default function AdminPage() {
  // The admin's id is in the query, read in the browser; the session tells
  // whether it is the signed-in admin
  return (
    <Suspense>
      <CurrentAdmin>
        {(currentUserId) => <AdminView currentUserId={currentUserId} />}
      </CurrentAdmin>
    </Suspense>
  )
}
