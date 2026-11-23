import { MessageCircleIcon, PhoneIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { PillLink } from "@/components/public/blocks"
import { telLink, whatsappLink } from "@/features/discovery/profile/profile"

/** How a patient reaches the specialist: WhatsApp first, else a call */
export interface Contact {
  whatsapp: string | null
  phone: string | null
}

/** The page's main actions: chat on WhatsApp, and call when there is a number */
export function ContactActions({
  contact,
  tone,
}: {
  contact: Contact
  /** "brand": on the purple hero; "accent": on the green call to action */
  tone: "brand" | "accent"
}) {
  const t = useTranslations("PublicProfile.contact")
  const onBrand = tone === "brand"

  return (
    <div className="flex flex-wrap gap-3">
      {contact.whatsapp && (
        <PillLink
          href={whatsappLink(contact.whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          tone={onBrand ? "light" : "ink"}
        >
          <MessageCircleIcon aria-hidden />
          {t("whatsapp")}
        </PillLink>
      )}
      {contact.phone && (
        <PillLink
          href={telLink(contact.phone)}
          tone={onBrand || contact.whatsapp ? "ghost" : "ink"}
        >
          <PhoneIcon aria-hidden />
          {t("call")}
        </PillLink>
      )}
    </div>
  )
}

/**
 * On phones, the chat button stays at the bottom of the screen while the
 * profile scrolls
 */
export function StickyContactBar({ contact }: { contact: Contact }) {
  const t = useTranslations("PublicProfile.contact")
  const href = contact.whatsapp
    ? whatsappLink(contact.whatsapp)
    : contact.phone && telLink(contact.phone)
  if (!href) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/90 p-3 backdrop-blur md:hidden">
      <PillLink
        href={href}
        target={contact.whatsapp ? "_blank" : undefined}
        rel={contact.whatsapp ? "noopener noreferrer" : undefined}
        className="w-full"
      >
        {contact.whatsapp ? (
          <MessageCircleIcon aria-hidden />
        ) : (
          <PhoneIcon aria-hidden />
        )}
        {contact.whatsapp ? t("whatsapp") : t("call")}
      </PillLink>
    </div>
  )
}
