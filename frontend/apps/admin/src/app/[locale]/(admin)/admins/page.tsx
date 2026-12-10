import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { Suspense } from "react"

import { AdminsSection } from "@/features/admins/admins-section"
import { CurrentAdmin } from "@/features/admins/current-admin"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admins")
  return { title: t("metaTitle") }
}

export default function AdminsPage() {
  // Marks the signed-in admin's own row
  return (
    <Suspense>
      <CurrentAdmin>
        {(currentUserId) => <AdminsSection currentUserId={currentUserId} />}
      </CurrentAdmin>
    </Suspense>
  )
}
