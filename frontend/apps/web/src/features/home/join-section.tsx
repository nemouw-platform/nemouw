import { cn } from "@workspace/ui/lib/utils"
import { ArrowRightIcon, BadgeCheckIcon, UserRoundIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Block, Display, pillButtonClass } from "@/components/public/blocks"
import { LeafMark } from "@/components/public/leaf-mark"
import { Link } from "@/i18n/navigation"

const STEPS = ["signup", "profile", "verified"] as const

/**
 * #for-specialists: what joining takes, and the way in. The steps are a
 * timeline, one thread through numbered dots, ending on the leaf green
 * "verified" dot and the profile it puts online.
 */
export function JoinSection() {
  const t = useTranslations("Home.join")

  return (
    <Block
      tone="brand"
      id="for-specialists"
      aria-labelledby="join-title"
      className="relative isolate grid scroll-mt-28 gap-12 overflow-hidden lg:grid-cols-2 lg:items-center lg:gap-16"
    >
      <LeafMark className="pointer-events-none absolute -start-16 -bottom-24 -z-10 h-[26rem] text-white/[0.07] sm:h-[30rem] rtl:-scale-x-100" />

      <div className="flex flex-col gap-5">
        <p className="text-sm font-bold tracking-wider uppercase opacity-80">
          {t("eyebrow")}
        </p>
        <Display id="join-title" size="lg">
          {t("title")}
        </Display>
        <p className="max-w-lg text-lg text-pretty opacity-85">
          {t("description")}
        </p>
        <Link href="/signup" className={pillButtonClass("light", "self-start")}>
          {t("cta")}
          <ArrowRightIcon className="rtl:rotate-180" aria-hidden />
        </Link>
      </div>

      <ol className="flex flex-col gap-8">
        {STEPS.map((step, index) => {
          const last = index === STEPS.length - 1
          return (
            <li key={step} className="relative flex gap-5">
              {/* The thread to the next dot, across the gap between steps */}
              {!last && (
                <span
                  aria-hidden
                  className="absolute start-[calc(1.25rem-1px)] top-12 -bottom-6 w-0.5 rounded-full bg-white/25"
                />
              )}
              <span
                aria-hidden
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full text-lg font-extrabold",
                  last
                    ? "bg-brand-accent text-brand-accent-foreground"
                    : "bg-white text-brand"
                )}
              >
                {last ? <BadgeCheckIcon className="size-5" /> : index + 1}
              </span>
              <div className="flex flex-col gap-1 pt-1.5">
                <h3 className="text-xl font-bold">
                  {t(`steps.${step}.title`)}
                </h3>
                <p className="text-pretty opacity-85">
                  {t(`steps.${step}.text`)}
                </p>
                {last && <LiveProfile />}
              </div>
            </li>
          )
        })}
      </ol>
    </Block>
  )
}

/** What the last step leads to: the profile, verified and online */
function LiveProfile() {
  return (
    <div
      aria-hidden
      className="mt-4 flex items-center gap-3 self-start rounded-2xl bg-card p-3 pe-4 text-card-foreground shadow-xl shadow-black/20 motion-safe:-rotate-2 rtl:motion-safe:rotate-2"
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
        <UserRoundIcon className="size-5" />
      </span>
      <span className="flex flex-col gap-1.5">
        <span className="h-2.5 w-24 rounded-full bg-foreground/80" />
        <span className="h-2 w-16 rounded-full bg-muted-foreground/40" />
      </span>
      <BadgeCheckIcon className="ms-2 size-7 fill-brand-accent text-brand-accent-foreground" />
    </div>
  )
}
