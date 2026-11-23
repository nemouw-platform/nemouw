import type { SpecialistLocation } from "@workspace/api"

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
