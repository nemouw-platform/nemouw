"use client"

import { DashboardConfigProvider } from "@workspace/dashboard/config"

import { specialistReviewPath } from "@/features/syndicate/sections"
import { reviewsApi, syndicatesApi } from "@/lib/api"

const config = {
  reviews: reviewsApi,
  syndicates: syndicatesApi,
  reviewPath: specialistReviewPath,
}

/** The shared screens (review, staff, details), wired to this app's API and pages */
export function SyndicateConfig({ children }: { children: React.ReactNode }) {
  return (
    <DashboardConfigProvider value={config}>{children}</DashboardConfigProvider>
  )
}
