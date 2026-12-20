import { cn } from "@workspace/ui/lib/utils"
import {
  BadgeCheckIcon,
  MapPinIcon,
  SearchIcon,
  UserRoundIcon,
} from "lucide-react"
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
 * What Nemouw does, floating around the people in the hero. Each card sits
 * by the one it is about: the specialist's verified profile beside her, the
 * family's search and message beside the child. Decoration (the page says
 * it all in words), so hidden from screen readers. Placed in % of the
 * people's box, on wide screens only: on phones and tablets the people
 * fill the width, and the cards would cover them or run off the screen.
 */
export function HeroCards() {
  const t = useTranslations("Home.how.scene")

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 hidden lg:block"
    >
      {/* The specialist's side */}
      <FloatingCard delay={300} className="-start-[40%] top-[16%] gap-3 p-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
          <UserRoundIcon className="size-5" />
        </span>
        <span className="flex flex-col gap-0.5">
          {t("role")}
          <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <BadgeCheckIcon className="size-4 fill-brand-accent text-brand-accent-foreground" />
            {t("verified")}
          </span>
        </span>
      </FloatingCard>

      {/* The family's side */}
      <FloatingCard delay={550} className="-end-[16%] top-[10%]">
        <SearchIcon className="size-4 text-muted-foreground" />
        {t("query")}
        <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
          <MapPinIcon className="size-3" />
          {t("place")}
        </span>
      </FloatingCard>

      <FloatingCard
        delay={800}
        className="-end-[30%] top-[64%] max-w-60 items-start bg-whatsapp/90 font-medium text-whatsapp-foreground"
      >
        <WhatsappIcon className="mt-0.5 size-4 shrink-0" />
        <span className="text-pretty">{t("message")}</span>
      </FloatingCard>
    </div>
  )
}
