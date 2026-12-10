/** A lookup the backend names in each locale (a condition, a specialty) */
export interface LocalizedLabels {
  name?: string
  label?: string
  label_fr?: string
  label_ar?: string
}

/** Its name in the page's language, else in English */
export function localizedLabel(item: LocalizedLabels, locale: string): string {
  const translated =
    locale === "fr"
      ? item.label_fr
      : locale === "ar"
        ? item.label_ar
        : undefined
  return translated || item.label || item.name || ""
}
