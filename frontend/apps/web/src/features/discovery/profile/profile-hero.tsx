import type { SpecialistPublicProfile } from "@workspace/api"
import { BadgeCheckIcon, UserRoundIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Block, Display, Pill } from "@/components/public/blocks"
import {
  ContactActions,
  type Contact,
} from "@/features/discovery/profile/contact-actions"
import { fullName, HERO_CONTACT_ID } from "@/features/discovery/profile/profile"
import { ShareButton } from "@/features/discovery/profile/share-button"

/**
 * The profile's opening block: their photo, who they are and that they are
 * verified, how to reach them, and a way to share the page
 */
export function ProfileHero({
  profile,
  specialty,
  contact,
}: {
  profile: SpecialistPublicProfile
  specialty: string | undefined
  contact: Contact
}) {
  const t = useTranslations("PublicProfile")
  const name = fullName(profile)

  return (
    <Block
      tone="brand"
      // A soft glow of the highlight violet toward the far corner
      className="relative flex flex-col gap-6 overflow-hidden bg-linear-to-br from-brand from-45% to-highlight/70 sm:flex-row sm:items-center sm:gap-10 rtl:bg-linear-to-bl"
    >
      <Decoration />

      <div className="relative size-28 shrink-0 overflow-hidden rounded-full bg-secondary ring-4 ring-white/20 sm:size-40 lg:size-48">
        {profile.profile_picture_url ? (
          // CDN images the backend resized; next/image adds nothing here
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.profile_picture_url}
            alt={name}
            className="size-full object-cover"
          />
        ) : (
          <UserRoundIcon
            aria-hidden
            className="absolute inset-0 m-auto size-1/2 text-brand/60"
          />
        )}
      </div>

      <div className="relative flex min-w-0 flex-col items-start gap-5">
        {specialty && (
          <Pill className="bg-white/12 text-brand-foreground">{specialty}</Pill>
        )}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Display as="h1" size="xl">
              {name}
            </Display>
            <BadgeCheckIcon
              role="img"
              aria-label={t("verified")}
              className="size-8 shrink-0 sm:size-10"
            >
              <title>{t("verified")}</title>
            </BadgeCheckIcon>
          </div>
          {profile.title && (
            <p className="text-xl font-semibold text-brand-foreground/90 sm:text-2xl">
              {profile.title}
            </p>
          )}
          {profile.headline && (
            <p className="max-w-xl text-lg text-pretty text-brand-foreground/80">
              {profile.headline}
            </p>
          )}
        </div>
        <div id={HERO_CONTACT_ID}>
          <ContactActions contact={contact} />
        </div>
      </div>

      <ShareButton
        title={name}
        className="absolute end-4 top-4 sm:end-6 sm:top-6"
      />
    </Block>
  )
}

/** Faint rings in the far corner, echoing the logo's curves */
function Decoration() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute -end-28 -bottom-44 size-96 rounded-full border-[3.5rem] border-white/5" />
      <div className="absolute -end-10 -bottom-20 size-56 rounded-full bg-white/4" />
    </div>
  )
}
