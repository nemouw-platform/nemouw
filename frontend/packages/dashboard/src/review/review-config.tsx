"use client"

import type { ReviewsApi, SyndicatesApi } from "@workspace/api"
import * as React from "react"

/** What the review screens need from the app around them */
export interface ReviewConfig {
  /** Decisions on specialists and credentials */
  reviews: ReviewsApi
  /** A syndicate's credentials, for the specialist's own */
  syndicates: SyndicatesApi
  /** The review page of one specialist, without locale */
  reviewPath: (specialistId: string) => string
}

const ReviewConfigContext = React.createContext<ReviewConfig | null>(null)

/** Wraps an area with review screens (a syndicate's, the admin's) */
export function ReviewConfigProvider({
  value,
  children,
}: {
  value: ReviewConfig
  children: React.ReactNode
}) {
  return (
    <ReviewConfigContext.Provider value={value}>
      {children}
    </ReviewConfigContext.Provider>
  )
}

export function useReviewConfig(): ReviewConfig {
  const config = React.useContext(ReviewConfigContext)
  if (!config) {
    throw new Error("useReviewConfig needs a ReviewConfigProvider above it")
  }
  return config
}
