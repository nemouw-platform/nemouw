import type { Metadata } from "next"

import { PublicPage } from "@/components/public/public-page"
import { LegalPage, legalMetadata } from "@/features/legal/legal-page"

export function generateMetadata(): Promise<Metadata> {
  return legalMetadata("privacy")
}

/** /privacy: what Nemouw collects and why */
export default function PrivacyPage() {
  return (
    <PublicPage>
      <LegalPage kind="privacy" />
    </PublicPage>
  )
}
