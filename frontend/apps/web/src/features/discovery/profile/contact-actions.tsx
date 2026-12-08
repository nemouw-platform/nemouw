import { PhoneIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { PillLink } from "@/components/public/blocks"
import { WhatsappIcon } from "@/components/public/whatsapp-icon"
import { telLink, whatsappLink } from "@/features/discovery/profile/profile"

/** How a patient reaches the specialist: WhatsApp first, else a call */
export interface Contact {
  whatsapp: string | null
  phone: string | null
}

/**
 * The hero's actions, on its purple: chat on WhatsApp, and call when there
 * is a number
 */
export function ContactActions({ contact }: { contact: Contact }) {
  const t = useTranslations("PublicProfile.contact")

  return (
    <div className="flex flex-wrap gap-3">
      {contact.whatsapp && (
        <PillLink
          href={whatsappLink(contact.whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          tone="light"
        >
          <WhatsappIcon />
          {t("whatsapp")}
        </PillLink>
      )}
      {contact.phone && (
        <PillLink
          href={telLink(contact.phone)}
          tone={contact.whatsapp ? "ghost" : "light"}
        >
          <PhoneIcon aria-hidden />
          {t("call")}
        </PillLink>
      )}
    </div>
  )
}
