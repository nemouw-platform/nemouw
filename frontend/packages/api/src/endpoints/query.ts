/** Values a list endpoint takes in its query string */
export type QueryParams = Record<string, string | number | boolean | undefined>

/** `path` with the parameters that have a value as its query string */
export function withQuery(path: string, params: QueryParams = {}): string {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value))
  }
  return query.size > 0 ? `${path}?${query}` : path
}
