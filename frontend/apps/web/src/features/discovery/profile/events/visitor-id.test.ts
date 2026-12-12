import { describe, expect, it } from "vitest"

import { visitorId } from "./visitor-id"

function memoryStorage(initial: Record<string, string> = {}) {
  const items = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    items,
  }
}

describe("visitorId", () => {
  it("makes an id once, then gives the same one back", () => {
    const storage = memoryStorage()
    const first = visitorId(storage)
    expect(first).toMatch(/^[0-9a-f]{32}$/)
    expect(visitorId(storage)).toBe(first)
  })

  it("replaces a saved value the backend would refuse", () => {
    const storage = memoryStorage({ "nemouw.visitor": "bad id!" })
    expect(visitorId(storage, () => "fresh_id_123")).toBe("fresh_id_123")
    expect(storage.items.get("nemouw.visitor")).toBe("fresh_id_123")
  })

  it("gives none when storage is missing or refuses", () => {
    expect(visitorId(undefined)).toBeUndefined()
    const refusing = {
      getItem: () => {
        throw new Error("SecurityError")
      },
      setItem: () => {},
    }
    expect(visitorId(refusing)).toBeUndefined()
  })
})
