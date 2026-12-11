/**
 * The item for this page: the one whose path is the page's, or the longest
 * that contains it (a record under its section: /syndicates/view marks
 * /syndicates). The home ("/") only marks itself.
 */
export function currentHref(
  items: readonly { href: string }[],
  pathname: string
): string | undefined {
  const contains = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`))
  return items
    .map((item) => item.href)
    .filter(contains)
    .sort((a, b) => b.length - a.length)[0]
}
