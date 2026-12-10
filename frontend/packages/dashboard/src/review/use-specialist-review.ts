"use client"

import type { CredentialResponse, SpecialistResponse } from "@workspace/api"
import { useLoad } from "@workspace/ui/hooks/use-load"
import * as React from "react"

import { useReviewConfig } from "./review-config"

/**
 * Whether reviewers can verify or reject the specialist and their
 * credentials: only while the account is active, since a suspended or
 * deleted account keeps its earlier decisions (ACCOUNT_NOT_REVIEWABLE)
 */
export function isReviewable(specialist: SpecialistResponse): boolean {
  return (specialist.user_status ?? "active") === "active"
}

interface SpecialistReview {
  specialist: SpecialistResponse
  credentials: CredentialResponse[]
}

/**
 * One specialist under review: their profile and the credentials they sent
 * their syndicate. Decisions swap in what the backend returns, so the page
 * shows the new status without loading again.
 *
 * The backend has no "credentials of one specialist" for reviewers: they
 * come from the syndicate's queue. Syndicate staff know the syndicate and
 * load both at once; admins learn it from the profile first.
 */
export function useSpecialistReview(
  specialistId: string,
  syndicateId?: string
) {
  const { reviews, syndicates } = useReviewConfig()
  const [review, setReview] = React.useState<SpecialistReview | null>(null)
  const load = useLoad(
    async (signal): Promise<SpecialistReview> => {
      const queueOf = async (
        id: string | undefined
      ): Promise<CredentialResponse[]> =>
        id ? syndicates.credentialQueue(id, undefined, { signal }) : []
      let specialist: SpecialistResponse
      let queue: CredentialResponse[]
      if (syndicateId) {
        ;[specialist, queue] = await Promise.all([
          reviews.getSpecialist(specialistId, { signal }),
          queueOf(syndicateId),
        ])
      } else {
        specialist = await reviews.getSpecialist(specialistId, { signal })
        queue = await queueOf(specialist.syndicate_id)
      }
      return {
        specialist,
        credentials: queue.filter((c) => c.specialist_id === specialistId),
      }
    },
    { onSuccess: setReview }
  )

  const setSpecialist = React.useCallback(
    (specialist: SpecialistResponse) =>
      setReview((current) => current && { ...current, specialist }),
    []
  )
  const setCredential = React.useCallback(
    (credential: CredentialResponse) =>
      setReview(
        (current) =>
          current && {
            ...current,
            credentials: current.credentials.map((c) =>
              c.id === credential.id ? credential : c
            ),
          }
      ),
    []
  )

  return { ...load, review, setSpecialist, setCredential }
}
