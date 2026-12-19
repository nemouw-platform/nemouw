import { ShieldCheckIcon } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { loadCatalog } from "@/features/home/catalog/load-catalog"

/** The syndicates that verify Nemouw's specialists, by name */
export async function SyndicatesStrip() {
  const catalog = await loadCatalog()
  const names = (catalog?.syndicates ?? [])
    .map((syndicate) => syndicate.name ?? "")
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b))
  if (names.length === 0) return null
  const t = await getTranslations("Home.syndicates")

  return (
    <section
      aria-labelledby="syndicates-title"
      className="flex flex-col items-center gap-6 text-center"
    >
      <div className="flex max-w-2xl flex-col gap-2">
        <h2
          id="syndicates-title"
          className="text-2xl font-extrabold tracking-tight text-balance sm:text-3xl"
        >
          {t("title")}
        </h2>
        <p className="text-pretty text-muted-foreground">{t("description")}</p>
      </div>
      <ul className="flex flex-wrap justify-center gap-3">
        {names.map((name) => (
          <li
            key={name}
            className="inline-flex items-center gap-2 rounded-2xl border bg-card px-4 py-3 font-semibold"
          >
            <ShieldCheckIcon
              className="size-5 shrink-0 text-primary"
              aria-hidden
            />
            {name}
          </li>
        ))}
      </ul>
    </section>
  )
}
