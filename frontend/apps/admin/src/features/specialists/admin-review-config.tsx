"use client"

import { ReviewConfigProvider } from "@workspace/dashboard/review"

import { specialistReviewPath } from "@/features/shell/sections"
import { reviewsApi, syndicatesApi } from "@/lib/api"

const config = {
  reviews: reviewsApi,
  syndicates: syndicatesApi,
  reviewPath: specialistReviewPath,
}

/** The shared review screens, wired to the admin's API and pages */
export function AdminReviewConfig({ children }: { children: React.ReactNode }) {
  return <ReviewConfigProvider value={config}>{children}</ReviewConfigProvider>
}
