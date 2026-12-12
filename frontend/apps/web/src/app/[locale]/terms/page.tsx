import type { Metadata } from "next"

import { PublicPage } from "@/components/public/public-page"
import { LegalPage, legalMetadata } from "@/features/legal/legal-page"

export function generateMetadata(): Promise<Metadata> {
  return legalMetadata("terms")
}

/** /terms: the rules for using Nemouw */
export default function TermsPage() {
  return (
    <PublicPage>
      <LegalPage kind="terms" />
    </PublicPage>
  )
}
