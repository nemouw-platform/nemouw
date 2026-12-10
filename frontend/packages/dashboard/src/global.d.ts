import type { Locale } from "@workspace/i18n"
import type authMessages from "@workspace/auth/messages/en.json"

import type messages from "./messages/en.json"

// Types this package's useTranslations / getTranslations keys against its
// own texts and the ones of @workspace/auth it uses (form errors). Each app
// declares its own AppConfig, which applies when the app compiles this code.
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale
    Messages: typeof authMessages & typeof messages
  }
}
