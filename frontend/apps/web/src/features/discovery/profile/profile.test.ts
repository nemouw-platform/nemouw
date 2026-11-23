import { describe, expect, it } from "vitest"

import {
  formatClock,
  fullName,
  mapsLink,
  telLink,
  whatsappLink,
} from "@/features/discovery/profile/profile"

describe("profile helpers", () => {
  it("joins the name parts it has", () => {
    expect(fullName({ first_name: "Omar", last_name: "Antar" })).toBe(
      "Omar Antar"
    )
    expect(fullName({ first_name: "Omar" })).toBe("Omar")
  })

  it("links WhatsApp and calls with digits only", () => {
    expect(whatsappLink("+961 76 533 682")).toBe("https://wa.me/96176533682")
    expect(telLink("+961 (76) 533-682")).toBe("tel:+96176533682")
  })

  it("maps the pin, else the address", () => {
    expect(
      mapsLink({ latitude: 33.89, longitude: 35.5, city: "Beirut" }, "Lebanon")
    ).toBe("https://www.google.com/maps/search/?api=1&query=33.89%2C35.5")
    expect(
      mapsLink({ address_line1: "Hamra St", city: "Beirut" }, "Lebanon")
    ).toBe(
      "https://www.google.com/maps/search/?api=1&query=Hamra%20St%2C%20Beirut%2C%20Lebanon"
    )
  })

  it("writes times the way the language does", () => {
    expect(formatClock("09:30", "en")).toBe("9:30 AM")
    expect(formatClock("17:00", "fr")).toBe("17:00")
  })
})
