import type { Locale } from "@workspace/i18n"

import type messages from "./messages/en.json"

// Types this package's useTranslations / getTranslations keys against its
// own texts. Each app declares its own AppConfig (its texts plus these), and
// that one applies when the app compiles this code.
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale
    Messages: typeof messages
  }
}

declare module "react" {
  interface InputHTMLAttributes<T> {
    /** Safari: rules its password generator follows, e.g. "minlength: 8;" */
    passwordrules?: string
  }
}
