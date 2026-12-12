import type { Locale } from "@workspace/i18n"

import type { LegalContent, LegalKind } from "@/features/legal/types"

/** When the texts last changed (every language at once) */
export const LEGAL_UPDATED = "2026-12-12"

/** Where questions about these texts go. To be confirmed before launch */
export const LEGAL_CONTACT_EMAIL = "privacy@nemouw.com"

/**
 * Each language's texts load only on the page that shows them, so the long
 * documents stay out of the messages every page sends to the browser
 */
const CONTENT: Record<Locale, () => Promise<{ legal: LegalContent }>> = {
  en: () => import("@/features/legal/content/en"),
  fr: () => import("@/features/legal/content/fr"),
  ar: () => import("@/features/legal/content/ar"),
}

export async function loadLegalDocument(kind: LegalKind, locale: Locale) {
  const { legal } = await CONTENT[locale]()
  return legal[kind]
}
