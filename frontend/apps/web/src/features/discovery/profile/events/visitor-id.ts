/** Where the browser keeps its visitor id */
const KEY = "nemouw.visitor"

/** The backend's visitor_id rule */
const SHAPE = /^[A-Za-z0-9_-]{8,64}$/

/** 32 random hex characters (crypto.randomUUID needs HTTPS) */
function randomId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
}

/**
 * This browser's random visitor id, made and kept on first use, so the
 * backend counts a returning visitor once a day and as one unique visitor.
 * It names no one, and the backend keeps only a keyed hash of it. None when
 * the browser refuses storage: the event still counts, just not as unique.
 */
export function visitorId(
  storage: Pick<Storage, "getItem" | "setItem"> | undefined,
  create: () => string = randomId
): string | undefined {
  if (!storage) return undefined
  try {
    const saved = storage.getItem(KEY)
    if (saved && SHAPE.test(saved)) return saved
    const id = create()
    storage.setItem(KEY, id)
    return id
  } catch {
    // Storage blocked (private browsing, site settings) or full
    return undefined
  }
}

/** localStorage, or none where reading it throws */
export function browserStorage(): Storage | undefined {
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}
