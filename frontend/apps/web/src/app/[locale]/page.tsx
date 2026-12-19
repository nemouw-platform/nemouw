import { Suspense } from "react"

import { PublicPage } from "@/components/public/public-page"
import { AcrossLebanon } from "@/features/home/across-lebanon"
// Hidden for now, to bring back later (with the section below)
// import { ConditionChips } from "@/features/home/catalog/condition-chips"
import {
  SpecialtyCards,
  SpecialtyCardsSkeleton,
} from "@/features/home/catalog/specialty-cards"
import { SyndicatesStrip } from "@/features/home/catalog/syndicates-strip"
import { Faq } from "@/features/home/faq"
import { Hero } from "@/features/home/hero"
import { HowItWorks } from "@/features/home/how-it-works"
import { JoinSection } from "@/features/home/join-section"

export default function Page() {
  return (
    <PublicPage clearBarAtTop className="max-w-none px-0 py-0 sm:px-0 sm:py-0">
      <Hero />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-24 px-4 py-16 sm:gap-32 sm:px-6 sm:py-24">
        <Suspense fallback={<SpecialtyCardsSkeleton />}>
          <SpecialtyCards />
        </Suspense>
        <HowItWorks />
        <Suspense>
          <SyndicatesStrip />
        </Suspense>
        {/* Conditions, hidden for now: to bring back, uncomment this and its import
        <Suspense>
          <ConditionChips />
        </Suspense>
        */}
        <JoinSection />
        <Faq />
        <AcrossLebanon />
      </div>
    </PublicPage>
  )
}
