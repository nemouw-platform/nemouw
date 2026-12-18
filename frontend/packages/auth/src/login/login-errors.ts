import { LOGIN_FIELDS, type LoginValues } from "./login-schema"
import { isApiError, type FieldErrorCode } from "@workspace/api"

import { pickFieldErrors } from "../forms/api-errors"

export type LoginFailure =
  | {
      kind: "fields"
      fields: Array<{ name: keyof LoginValues; code: FieldErrorCode }>
    }
  /** Wrong password, unknown email or deleted account: deliberately one answer */
  | { kind: "invalidCredentials" }
  /** Right password, but the account is suspended */
  | { kind: "suspended" }
  /** Right password, but the email was never confirmed */
  | { kind: "notVerified" }
  /** Right password, but this app is not for the account's role */
  | { kind: "notAllowed" }
  | { kind: "general" }

const BY_CODE: Partial<Record<string, LoginFailure>> = {
  INVALID_CREDENTIALS: { kind: "invalidCredentials" },
  ACCOUNT_SUSPENDED: { kind: "suspended" },
  ACCOUNT_NOT_VERIFIED: { kind: "notVerified" },
}

/**
 * Thrown after a login whose role this app does not accept (the session is
 * already signed out again)
 */
export class RoleNotAllowedError extends Error {
  constructor() {
    super("This account's role cannot sign in to this app")
    this.name = "RoleNotAllowedError"
  }
}

/** Classify a login error; pure, so it is easy to test */
export function classifyLoginError(error: unknown): LoginFailure {
  if (error instanceof RoleNotAllowedError) return { kind: "notAllowed" }
  const known = isApiError(error) ? BY_CODE[error.code] : undefined
  if (known) return known
  const fields = pickFieldErrors(error, LOGIN_FIELDS)
  return fields.length > 0 ? { kind: "fields", fields } : { kind: "general" }
}
