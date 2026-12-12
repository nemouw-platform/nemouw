export const LEGAL_KINDS = ["privacy", "terms"] as const

export type LegalKind = (typeof LEGAL_KINDS)[number]

/** A paragraph, or a bulleted list. "{email}" becomes the contact address */
export type LegalBlock = string | readonly string[]

export interface LegalSection {
  /** The heading's anchor: the same in every language */
  id: string
  title: string
  body: readonly LegalBlock[]
}

export interface LegalDocument {
  title: string
  /** For search results and link previews */
  description: string
  intro: string
  sections: readonly LegalSection[]
}

/** One language's documents */
export type LegalContent = Record<LegalKind, LegalDocument>
