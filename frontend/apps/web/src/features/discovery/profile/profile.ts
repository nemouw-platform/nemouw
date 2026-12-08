import type { SpecialistLocation } from "@workspace/api"

/** The hero's contact buttons; the phone bar shows once they scroll away */
export const HERO_CONTACT_ID = "profile-contact"

/** The backend's username rule (stored lowercase) */
const USERNAME = /^[a-z0-9._-]{3,30}$/

/**
 * The username in a profile URL, as the backend stores it: decoded, without
 * the "@" people copy from the site ("@rana.h" is shown everywhere), and
 * lowercase. `canonical` is false when the URL should be rewritten to it.
 * Null when it cannot be a username at all.
 */
export function readUsername(
  segment: string
): { username: string; canonical: boolean } | null {
  let decoded = segment
  try {
    decoded = decodeURIComponent(segment)
  } catch {
    // A stray "%": keep it as typed, and let the rule below refuse it
  }
  const username = decoded.trim().replace(/^@/, "").toLowerCase()
  if (!USERNAME.test(username)) return null
  return { username, canonical: username === decoded }
}

type RangeFormat = Intl.NumberFormat & {
  // In every browser we support; missing from this TypeScript lib
  formatRange(start: number, end: number): string
}

/**
 * A range as the language writes it ("$40 – $60", "3–12"); one end alone is
 * worded by `from` / `upTo` ("From $40"). Null when neither end is set.
 */
export function formatRange(
  min: number | null | undefined,
  max: number | null | undefined,
  formatter: Intl.NumberFormat,
  words: { from: (value: string) => string; upTo: (value: string) => string }
): string | null {
  const show = (value: number) => formatter.format(value)
  if (min != null && max != null) {
    return min === max
      ? show(min)
      : (formatter as RangeFormat).formatRange(min, max)
  }
  if (min != null) return words.from(show(min))
  if (max != null) return words.upTo(show(max))
  return null
}

/** Session prices: whole amounts in the profile's currency */
export function priceFormat(locale: string, currency = "USD") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  })
}

/** "Omar Antar" */
export function fullName(person: {
  first_name?: string
  last_name?: string
}): string {
  return [person.first_name, person.last_name].filter(Boolean).join(" ")
}

/** A WhatsApp chat with this number ("+961 76 533 682" -> wa.me/96176533682) */
export function whatsappLink(phone: string): string {
  return `https://wa.me/${phone.replace(/\D/g, "")}`
}

/** A phone call link, digits and the leading + only */
export function telLink(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`
}

/** Google Maps at the pin when there is one, else a search for the address */
export function mapsLink(
  location: SpecialistLocation,
  countryName: string | undefined
): string {
  const query =
    location.latitude != null && location.longitude != null
      ? `${location.latitude},${location.longitude}`
      : [
          location.address_line1,
          location.address_line2,
          location.city,
          countryName,
        ]
          .filter(Boolean)
          .join(", ")
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

/** "09:00" as that language writes a time of day ("9:00 AM" in English) */
export function formatClock(time: string, locale: string): string {
  const [hours, minutes] = time.split(":").map(Number)
  if (hours === undefined || minutes === undefined) return time
  return new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(Date.UTC(2024, 0, 1, hours, minutes))
}
