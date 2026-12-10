"use client"

import { DashboardConfigProvider } from "@workspace/dashboard/config"

import { specialistReviewPath } from "@/features/shell/sections"
import { reviewsApi, syndicatesApi } from "@/lib/api"

const config = {
  reviews: reviewsApi,
  syndicates: syndicatesApi,
  reviewPath: specialistReviewPath,
}

/** The shared screens (review, staff, details), wired to the admin's API and pages */
export function AdminConfig({ children }: { children: React.ReactNode }) {
  return (
    <DashboardConfigProvider value={config}>{children}</DashboardConfigProvider>
  )
}
