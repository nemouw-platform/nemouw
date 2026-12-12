"use client"

import { PillLink } from "@/components/public/blocks"
import { whatsappLink } from "@/features/discovery/profile/profile"

import { useRecordEvent } from "./events/profile-events"

/**
 * A pill that opens a WhatsApp chat with the specialist in a new tab, and
 * counts the tap for their statistics
 */
export function WhatsappLink({
  phone,
  ...props
}: Omit<React.ComponentProps<typeof PillLink>, "href" | "target" | "rel"> & {
  phone: string
}) {
  const record = useRecordEvent()
  return (
    <PillLink
      href={whatsappLink(phone)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => record("whatsapp_click")}
      {...props}
    />
  )
}
