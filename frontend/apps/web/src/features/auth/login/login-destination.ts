import { isApiError, type Role } from "@workspace/api"
import { nextFromLocation } from "@workspace/auth/session"

import { AFTER_SIGNUP_PATH, homePathFor } from "@/features/auth/lib/constants"
import { specialistsApi } from "@/lib/api"

/**
 * Where a user goes right after logging in (or resuming a session):
 * a specialist without a profile (404 SPECIALIST_NOT_FOUND) must onboard
 * first; anyone else returns to `?next=` (the page the proxy sent them away
 * from) or their home page.
 */
export async function loginDestination(
  role: Role,
  signal?: AbortSignal
): Promise<string> {
  if (role === "specialist" && !(await hasSpecialistProfile(signal))) {
    return AFTER_SIGNUP_PATH
  }
  return nextFromLocation() ?? homePathFor(role)
}

async function hasSpecialistProfile(signal?: AbortSignal): Promise<boolean> {
  try {
    await specialistsApi.getMe({ signal })
    return true
  } catch (error) {
    if (isApiError(error) && error.code === "SPECIALIST_NOT_FOUND") return false
    throw error
  }
}
