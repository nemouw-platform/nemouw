import { cn } from "@workspace/ui/lib/utils"
import { BadgeCheckIcon, MapPinIcon, SearchIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { WhatsappIcon } from "@/components/public/whatsapp-icon"

/** A small frosted card floating over the sky, rising in after `delay` ms */
function FloatingCard({
  delay,
  className,
  children,
}: {
  delay: number
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "absolute flex items-center gap-2 rounded-2xl bg-card/85 p-2.5 text-sm font-semibold text-card-foreground shadow-lg ring-1 shadow-brand/10 ring-black/5 backdrop-blur-md dark:ring-white/10",
        "motion-safe:animate-in motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-4",
        className
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

/**
 * What Nemouw does, floating around the people in the hero: the search,
 * the syndicate's check, the message. Decoration (the page says it all in
 * words), so hidden from screen readers. Placed in % of the people's box.
 */
export function HeroCards() {
  const t = useTranslations("Home.how.scene")

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <FloatingCard delay={300} className="start-0 top-[8%] sm:-start-[6%]">
        <SearchIcon className="size-4 text-muted-foreground" />
        {t("query")}
        <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
          <MapPinIcon className="size-3" />
          {t("place")}
        </span>
      </FloatingCard>

      <FloatingCard delay={550} className="end-0 top-[30%] sm:-end-[4%]">
        <BadgeCheckIcon className="size-5 fill-brand-accent text-brand-accent-foreground" />
        {t("verified")}
      </FloatingCard>

      <FloatingCard
        delay={800}
        className="-start-[2%] top-[52%] hidden max-w-60 items-start bg-whatsapp/90 font-medium text-whatsapp-foreground sm:flex lg:-start-[14%]"
      >
        <WhatsappIcon className="mt-0.5 size-4 shrink-0" />
        <span className="text-pretty">{t("message")}</span>
      </FloatingCard>
    </div>
  )
}
