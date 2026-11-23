import type { SpecialistPublicProfile } from "@workspace/api"
import { BadgeCheckIcon, UserRoundIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Block, Display, Pill } from "@/components/public/blocks"
import {
  ContactActions,
  type Contact,
} from "@/features/discovery/profile/contact-actions"
import { fullName } from "@/features/discovery/profile/profile"

/**
 * The profile's opening block: who they are, that they are verified, and
 * how to reach them, beside their cover image and photo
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
      className="grid items-center gap-10 overflow-hidden md:grid-cols-[1.15fr_1fr] lg:gap-14"
    >
      <div className="flex flex-col items-start gap-6">
        <div className="flex flex-wrap gap-2">
          <Pill className="bg-brand-accent text-brand-accent-foreground">
            <BadgeCheckIcon aria-hidden />
            {t("verified")}
          </Pill>
          {specialty && (
            <Pill className="bg-white/12 text-brand-foreground">
              {specialty}
            </Pill>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <Display as="h1" size="xl">
            {name}
          </Display>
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
        <ContactActions contact={contact} tone="brand" />
      </div>

      <ProfileImages profile={profile} name={name} />
    </Block>
  )
}

/** The cover image with the photo over its corner; the photo alone without one */
function ProfileImages({
  profile,
  name,
}: {
  profile: SpecialistPublicProfile
  name: string
}) {
  const photo = profile.profile_picture_url ? (
    // CDN images the backend resized; next/image adds nothing here
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={profile.profile_picture_url}
      alt={name}
      className="size-full object-cover"
    />
  ) : (
    <UserRoundIcon aria-hidden className="size-1/2 text-brand/60" />
  )

  if (!profile.cover_image_url) {
    return (
      <div className="relative mx-auto aspect-square w-full max-w-56 sm:max-w-sm">
        <div
          aria-hidden
          className="absolute inset-0 translate-x-4 translate-y-4 rounded-[2.5rem] bg-brand-accent rtl:-translate-x-4"
        />
        <div className="relative flex size-full items-center justify-center overflow-hidden rounded-[2.5rem] bg-secondary">
          {photo}
        </div>
      </div>
    )
  }

  return (
    <div className="relative ps-10 pb-10 sm:ps-12 sm:pb-12">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={profile.cover_image_url}
        alt=""
        className="aspect-[4/3] w-full rounded-[2rem] object-cover"
      />
      <div className="absolute start-0 bottom-0 flex size-32 items-center justify-center overflow-hidden rounded-[1.75rem] bg-secondary ring-8 ring-brand sm:size-40">
        {photo}
      </div>
    </div>
  )
}
