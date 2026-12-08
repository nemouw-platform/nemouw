"use client"

import { cn } from "@workspace/ui/lib/utils"
import { PhoneIcon, UserRoundIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import * as React from "react"

import { PillLink } from "@/components/public/blocks"
import { WhatsappIcon } from "@/components/public/whatsapp-icon"
import type { Contact } from "@/features/discovery/profile/contact-actions"
import {
  HERO_CONTACT_ID,
  telLink,
  whatsappLink,
} from "@/features/discovery/profile/profile"

interface FloatingContactCardProps {
  contact: Contact
  name: string
  photo: string | null
  /** e.g. "$35 – $55 / session"; none when no price is listed */
  price: string | null
}

/**
 * Who to contact and how, floating at the bottom of the screen (its end
 * corner from sm). Shown only while the hero's own buttons are out of view,
 * so one set of contact buttons is on screen at a time.
 */
export function FloatingContactCard({
  contact,
  name,
  photo,
  price,
}: FloatingContactCardProps) {
  const t = useTranslations("PublicProfile.contact")
  const shown = !useInView(HERO_CONTACT_ID)
  if (!contact.whatsapp && !contact.phone) return null

  return (
    <aside
      aria-label={t("cardLabel", { name })}
      // Out of reach while hidden: no focus, no screen reader
      inert={!shown}
      className={cn(
        "fixed inset-x-3 bottom-3 z-30 flex items-center gap-2.5 rounded-[1.5rem] border bg-card/95 p-2 ps-2.5 text-card-foreground shadow-xl backdrop-blur transition-[translate,opacity,visibility] duration-300 sm:inset-x-auto sm:end-6 sm:bottom-6 sm:max-w-md sm:gap-4 sm:p-2.5 sm:ps-3",
        shown
          ? "visible translate-y-0 opacity-100"
          : "invisible translate-y-6 opacity-0"
      )}
    >
      <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-secondary sm:size-11">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="size-full object-cover" />
        ) : (
          <UserRoundIcon
            aria-hidden
            className="absolute inset-0 m-auto size-1/2 text-brand/60"
          />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-bold">{name}</span>
        {price && (
          <span className="truncate text-xs text-muted-foreground sm:text-sm">
            {price}
          </span>
        )}
      </span>
      {contact.phone && (
        <a
          href={telLink(contact.phone)}
          aria-label={t("call")}
          className="flex size-10 shrink-0 items-center justify-center rounded-full border transition-colors outline-none hover:bg-muted focus-visible:ring-4 focus-visible:ring-ring/50 sm:size-11"
        >
          <PhoneIcon aria-hidden className="size-5" />
        </a>
      )}
      {contact.whatsapp && (
        <PillLink
          href={whatsappLink(contact.whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          tone="whatsapp"
          // Narrow phones: the green logo alone, leaving room for the name
          className="size-10 shrink-0 px-0 min-[400px]:w-auto min-[400px]:px-4 sm:h-11 sm:px-5"
        >
          <WhatsappIcon />
          <span className="sr-only min-[400px]:not-sr-only">
            {t("whatsappShort")}
          </span>
        </PillLink>
      )}
    </aside>
  )
}

/** Whether the element with this id is on screen (true until checked) */
function useInView(id: string): boolean {
  const [inView, setInView] = React.useState(true)

  React.useEffect(() => {
    const element = document.getElementById(id)
    if (!element) return
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry?.isIntersecting ?? true)
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [id])

  return inView
}
