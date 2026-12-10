import type { Messages } from "@workspace/auth/i18n/messages"
import type { Locale } from "@workspace/i18n"

/** This package's texts (review screens, credential cards, retry and close) */
export async function dashboardMessages(locale: Locale): Promise<Messages> {
  return (await import(`../messages/${locale}.json`)).default as Messages
}
