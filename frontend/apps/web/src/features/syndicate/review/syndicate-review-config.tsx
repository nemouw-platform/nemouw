"use client"

import { ReviewConfigProvider } from "@workspace/dashboard/review"

import { specialistReviewPath } from "@/features/syndicate/sections"
import { reviewsApi, syndicatesApi } from "@/lib/api"

const config = {
  reviews: reviewsApi,
  syndicates: syndicatesApi,
  reviewPath: specialistReviewPath,
}

/** The shared review screens, wired to this app's API and pages */
export function SyndicateReviewConfig({
  children,
}: {
  children: React.ReactNode
}) {
  return <ReviewConfigProvider value={config}>{children}</ReviewConfigProvider>
}
