import type { Locale } from "@workspace/i18n"

/** A messages file: nested objects of strings */
export type Messages = { [key: string]: string | Messages }

/** This package's texts (sign-in screens, form errors, shared controls) */
export async function authMessages(locale: Locale): Promise<Messages> {
  return (await import(`../messages/${locale}.json`)).default as Messages
}

/**
 * The shared texts with an app's own on top, merged key by key: an app adds
 * its namespaces and keys (page titles, its brand) and may reword a shared
 * one (e.g. an admin-only description) by giving the same key.
 */
export function mergeMessages(shared: Messages, app: Messages): Messages {
  const merged: Messages = { ...shared }
  for (const [key, value] of Object.entries(app)) {
    const base = merged[key]
    merged[key] =
      typeof value === "object" && typeof base === "object"
        ? mergeMessages(base, value)
        : value
  }
  return merged
}
