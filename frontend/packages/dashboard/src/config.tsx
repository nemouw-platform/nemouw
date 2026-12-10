"use client"

import type { ReviewsApi, SyndicatesApi } from "@workspace/api"
import * as React from "react"

/** What the shared screens need from the app around them */
export interface DashboardConfig {
  /** Decisions on specialists and credentials */
  reviews: ReviewsApi
  /** Syndicates: their details, staff, specialists and credentials */
  syndicates: SyndicatesApi
  /** The review page of one specialist, without locale */
  reviewPath: (specialistId: string) => string
}

const DashboardConfigContext = React.createContext<DashboardConfig | null>(null)

/** Wraps a signed-in area (a syndicate's, the admin's) around its pages */
export function DashboardConfigProvider({
  value,
  children,
}: {
  value: DashboardConfig
  children: React.ReactNode
}) {
  return (
    <DashboardConfigContext.Provider value={value}>
      {children}
    </DashboardConfigContext.Provider>
  )
}

export function useDashboardConfig(): DashboardConfig {
  const config = React.useContext(DashboardConfigContext)
  if (!config) {
    throw new Error(
      "useDashboardConfig needs a DashboardConfigProvider above it"
    )
  }
  return config
}
