import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@workspace/ui/components/accordion"
import { useTranslations } from "next-intl"

import { SectionHeading } from "@/features/home/section-heading"

const QUESTIONS = [
  "verified",
  "free",
  "contact",
  "care",
  "languages",
  "join",
] as const

/**
 * Questions people ask, each opening its answer. The answer slides open
 * (the page below moves with it instead of jumping); several can be open.
 */
export function Faq() {
  const t = useTranslations("Home.faq")

  return (
    <section
      aria-labelledby="faq-title"
      className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
    >
      <SectionHeading
        id="faq-title"
        eyebrow={t("eyebrow")}
        title={t("title")}
      />
      <Accordion multiple className="gap-3">
        {QUESTIONS.map((question) => (
          <AccordionItem
            key={question}
            className="rounded-3xl border bg-card px-6 py-1"
          >
            <AccordionTrigger className="items-center gap-4 rounded-none border-0 py-4 text-lg font-bold hover:no-underline focus-visible:underline focus-visible:ring-0 **:data-[slot=accordion-trigger-icon]:size-5 **:data-[slot=accordion-trigger-icon]:text-foreground">
              {t(`items.${question}.question`)}
            </AccordionTrigger>
            <AccordionContent className="pb-5 text-base text-pretty text-muted-foreground">
              {t(`items.${question}.answer`)}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
