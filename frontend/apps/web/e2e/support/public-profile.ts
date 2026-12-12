import type { Page } from "@playwright/test"

import { signUp, uniqueEmail } from "./auth"
import { callApi } from "@workspace/e2e/api"
import { pdfFile } from "./files"
import { onboard } from "./onboarding"
import { logInAsOwner } from "./syndicate"

type WithId = { id: string }

/**
 * A specialist with every part of a public profile filled in, verified by
 * the seeded syndicate owner (who is signed in afterwards). Their username
 * and email (their password is PASSWORD).
 */
export async function verifiedSpecialist(
  page: Page
): Promise<{ username: string; email: string }> {
  const email = uniqueEmail("public")
  await signUp(page, email)
  const username = await onboard(page)
  const me = await callApi<WithId>(page, "GET", "/specialists/me")

  await callApi(page, "PATCH", "/specialists/me", {
    data: {
      whatsapp_number: "+96176533682",
      years_of_experience: 8,
      primary_language: "ar",
      min_age_treated: 3,
      max_age_treated: 12,
      session_price_min: 40,
      session_price_max: 60,
    },
  })
  await callApi(page, "PUT", "/specialists/me/profiles/en", {
    data: {
      title: "Speech and language therapist",
      headline: "Helping children find their words, one session at a time",
      bio: "I work with children who are late to talk, stutter, or find reading hard.\n\nSessions are play-based, and parents join the last ten minutes.",
    },
  })

  const conditions = await callApi<WithId[]>(page, "GET", "/conditions")
  await callApi(page, "PUT", "/specialists/me/conditions", {
    data: { condition_ids: conditions.slice(0, 4).map((c) => c.id) },
  })

  const [lebanon] = await callApi<WithId[]>(page, "GET", "/countries")
  const clinic = await callApi<WithId>(
    page,
    "POST",
    "/specialists/me/locations",
    {
      data: {
        country_id: lebanon!.id,
        label: "Hamra clinic",
        city: "Beirut",
        address_line1: "Hamra Street, building 12",
        phone: "+9611345678",
        latitude: 33.8938,
        longitude: 35.5018,
        is_primary: true,
      },
    }
  )
  for (const [day, start, end] of [
    ["monday", "09:00", "13:00"],
    ["monday", "15:00", "18:00"],
    ["wednesday", "10:00", "16:00"],
    ["saturday", "09:00", "12:00"],
  ]) {
    await callApi(page, "POST", "/specialists/me/availabilities", {
      data: {
        location_id: clinic.id,
        day_of_week: day,
        start_time: start,
        end_time: end,
      },
    })
  }

  const credential = await callApi<WithId>(
    page,
    "POST",
    "/specialists/me/credentials",
    {
      multipart: {
        credential_type: "license",
        title: "Licence to practise speech therapy",
        issuing_organization: "Lebanese Ministry of Public Health",
        issue_date: "2017-06-01",
        document: pdfFile(),
      },
    }
  )

  await logInAsOwner(page)
  await callApi(page, "POST", `/credentials/${credential.id}/verify`)
  await callApi(page, "POST", `/specialists/by-id/${me.id}/verify`)
  return { username, email }
}
