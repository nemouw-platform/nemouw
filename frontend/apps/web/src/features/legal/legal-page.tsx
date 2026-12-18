import type { Locale } from "@workspace/i18n"
import type { Metadata } from "next"
import { getFormatter, getLocale, getTranslations } from "next-intl/server"

import { Block, Display } from "@/components/public/blocks"
import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_UPDATED,
  loadLegalDocument,
} from "@/features/legal/legal-documents"
import type { LegalBlock, LegalKind } from "@/features/legal/types"

export async function legalMetadata(kind: LegalKind): Promise<Metadata> {
  const doc = await loadLegalDocument(kind, (await getLocale()) as Locale)
  return { title: doc.title, description: doc.description }
}

/**
 * A legal text in the page's language: its title and date, the list of its
 * sections (each heading has an anchor), then the sections
 */
export async function LegalPage({ kind }: { kind: LegalKind }) {
  const locale = (await getLocale()) as Locale
  const [doc, t, format] = await Promise.all([
    loadLegalDocument(kind, locale),
    getTranslations("Legal"),
    getFormatter(),
  ])
  const updated = format.dateTime(new Date(`${LEGAL_UPDATED}T00:00:00Z`), {
    dateStyle: "long",
    timeZone: "UTC",
  })

  return (
    <div className="flex flex-col gap-10">
      <Block tone="soft" className="flex flex-col gap-5">
        <Display as="h1" size="xl">
          {doc.title}
        </Display>
        <p className="text-sm font-medium text-muted-foreground">
          {t("updated", { date: updated })}
        </p>
        <p className="max-w-3xl text-lg text-pretty">{doc.intro}</p>
      </Block>

      <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
        <nav
          aria-labelledby="legal-contents"
          className="rounded-2xl border p-5 lg:sticky lg:top-28 lg:self-start lg:border-0 lg:p-0"
        >
          <p id="legal-contents" className="mb-3 text-sm font-bold">
            {t("contents")}
          </p>
          <ol className="flex flex-col gap-2 text-sm">
            {doc.sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="flex max-w-3xl flex-col gap-10">
          {doc.sections.map((section) => (
            <section
              key={section.id}
              aria-labelledby={section.id}
              className="flex flex-col gap-4"
            >
              <h2
                id={section.id}
                className="scroll-mt-28 text-2xl font-extrabold tracking-tight"
              >
                {section.title}
              </h2>
              {section.body.map((block, index) => (
                <TextBlock key={index} block={block} />
              ))}
            </section>
          ))}
        </article>
      </div>
    </div>
  )
}

/** A paragraph or a bulleted list */
function TextBlock({ block }: { block: LegalBlock }) {
  if (typeof block === "string") {
    return (
      <p className="leading-7 text-pretty">
        <WithEmail text={block} />
      </p>
    )
  }
  return (
    <ul className="flex list-disc flex-col gap-2 ps-5 leading-7 marker:text-primary">
      {block.map((item) => (
        <li key={item} className="text-pretty">
          <WithEmail text={item} />
        </li>
      ))}
    </ul>
  )
}

/** The text, with "{email}" as a link to write to us */
function WithEmail({ text }: { text: string }) {
  const [before, ...rest] = text.split("{email}")
  if (rest.length === 0) return text
  return (
    <>
      {before}
      {rest.map((after, index) => (
        <span key={index}>
          <a
            href={`mailto:${LEGAL_CONTACT_EMAIL}`}
            dir="ltr"
            className="font-medium text-primary underline underline-offset-4"
          >
            {LEGAL_CONTACT_EMAIL}
          </a>
          {after}
        </span>
      ))}
    </>
  )
}
