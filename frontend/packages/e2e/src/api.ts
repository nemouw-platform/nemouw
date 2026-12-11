import { expect, type APIResponse, type Page } from "@playwright/test"

const API_URL = `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"}/v1`

type Body = { data?: unknown; multipart?: Record<string, unknown> }

/**
 * Calls the backend as whoever is signed in in this page's browser (the
 * session cookies are shared), for setup the test is not about. Waits out
 * the rate limit (about 5 requests a second) instead of failing on it.
 */
export async function callApi<T = unknown>(
  page: Page,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body: Body = {}
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const response: APIResponse = await page.request.fetch(
      `${API_URL}${path}`,
      {
        method,
        ...(body.multipart
          ? { multipart: body.multipart as never }
          : body.data !== undefined && { data: body.data }),
      }
    )
    if (response.status() === 429 && attempt < 5) {
      const seconds = Number(response.headers()["retry-after"] ?? 1)
      await new Promise((resolve) => setTimeout(resolve, seconds * 1000))
      continue
    }
    expect(response.ok(), `${method} ${path}: ${await response.text()}`).toBe(
      true
    )
    const text = await response.text()
    return (text ? JSON.parse(text) : undefined) as T
  }
}

/**
 * Waits for the backend's per-IP rate limit (about 5 requests a second) to
 * refill after a burst of setup calls. The Next server shares it (same
 * machine), and logins are never retried, so pages and sign-ins that follow
 * the setup would otherwise fail with "Too many attempts".
 */
export function letRateLimitRefill(page: Page) {
  return page.waitForTimeout(3000)
}
