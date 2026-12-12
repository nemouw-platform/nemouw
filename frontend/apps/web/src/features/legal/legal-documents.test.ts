import { locales } from "@workspace/i18n"
import { describe, expect, it } from "vitest"

import { loadLegalDocument } from "@/features/legal/legal-documents"
import { LEGAL_KINDS, type LegalDocument } from "@/features/legal/types"

const sectionIds = (doc: LegalDocument) => doc.sections.map(({ id }) => id)

/** Every text a document shows */
const textsOf = (doc: LegalDocument) => [
  doc.title,
  doc.description,
  doc.intro,
  ...doc.sections.flatMap((section) => [section.title, ...section.body.flat()]),
]

describe.each(LEGAL_KINDS)("the %s document", (kind) => {
  it("has the same sections, in the same order, in every language", async () => {
    const english = sectionIds(await loadLegalDocument(kind, "en"))
    for (const locale of locales) {
      expect(sectionIds(await loadLegalDocument(kind, locale))).toEqual(english)
    }
  })

  it("gives each section its own anchor", async () => {
    const ids = sectionIds(await loadLegalDocument(kind, "en"))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("has no empty text in any language", async () => {
    for (const locale of locales) {
      const texts = textsOf(await loadLegalDocument(kind, locale))
      expect(texts.every((text) => text.trim().length > 0)).toBe(true)
    }
  })

  it("names the contact address in the same places in every language", async () => {
    const count = (doc: LegalDocument) =>
      textsOf(doc).join(" ").split("{email}").length - 1
    const english = count(await loadLegalDocument(kind, "en"))
    for (const locale of locales) {
      expect(count(await loadLegalDocument(kind, locale))).toBe(english)
    }
  })
})
