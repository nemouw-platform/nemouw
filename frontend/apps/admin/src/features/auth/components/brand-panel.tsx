import { BadgeCheckIcon, ListChecksIcon, UsersRoundIcon } from "lucide-react"
import { useTranslations } from "next-intl"

const DUTIES = [
  { key: "verify", icon: BadgeCheckIcon },
  { key: "accounts", icon: UsersRoundIcon },
  { key: "lists", icon: ListChecksIcon },
] as const

/** Purple side of the sign-in pages: what the admin dashboard is for */
export function BrandPanel() {
  const t = useTranslations("Auth.brand")

  return (
    <aside className="flex flex-1 flex-col justify-between gap-12 rounded-3xl bg-brand p-10 text-brand-foreground xl:p-14">
      <div className="flex max-w-xl flex-col gap-5">
        <h2 className="text-4xl leading-tight font-semibold tracking-tight text-balance xl:text-5xl">
          {t.rich("headline", {
            em: (chunks) => <span className="text-brand-accent">{chunks}</span>,
          })}
        </h2>
        <p className="max-w-lg text-base/7 text-pretty text-brand-foreground/80">
          {t("description")}
        </p>
      </div>
      <ul className="flex max-w-lg flex-col gap-4">
        {DUTIES.map(({ key, icon: Icon }) => (
          <li key={key} className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
              <Icon aria-hidden className="size-5 text-brand-accent" />
            </span>
            <span className="pt-2 text-base/6 text-pretty">
              {t(`duties.${key}`)}
            </span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
