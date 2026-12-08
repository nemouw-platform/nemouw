import { describe, expect, it } from "vitest"

import {
  formatClock,
  formatRange,
  fullName,
  mapsLink,
  readUsername,
  telLink,
  whatsappLink,
} from "@/features/discovery/profile/profile"

describe("readUsername", () => {
  it("takes a plain username as it is", () => {
    expect(readUsername("rana.h")).toEqual({
      username: "rana.h",
      canonical: true,
    })
  })

  it.each([
    ["the @ shown on the site", "@rana.h"],
    ["an encoded @", "%40rana.h"],
    ["capitals", "Rana.H"],
  ])("rewrites %s to the plain username", (_, segment) => {
    expect(readUsername(segment)).toEqual({
      username: "rana.h",
      canonical: false,
    })
  })

  it.each(["ab", "rana h", "%E0%A4%A", "a".repeat(31), "@"])(
    "refuses %s",
    (segment) => {
      expect(readUsername(segment)).toBeNull()
    }
  )
})

describe("formatRange", () => {
  const words = {
    from: (value: string) => `From ${value}`,
    upTo: (value: string) => `Up to ${value}`,
  }
  const usd = new Intl.NumberFormat("en", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  })

  it("writes both ends, one value, or one end in words", () => {
    expect(formatRange(40, 60, usd, words)).toBe("$40 – $60")
    expect(formatRange(40, 40, usd, words)).toBe("$40")
    expect(formatRange(40, null, usd, words)).toBe("From $40")
    expect(formatRange(undefined, 60, usd, words)).toBe("Up to $60")
    expect(formatRange(null, null, usd, words)).toBeNull()
  })
})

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
