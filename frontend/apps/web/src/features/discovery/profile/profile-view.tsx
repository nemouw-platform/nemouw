import type { Locale } from "@workspace/i18n"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"

import { Block, Display } from "@/components/public/blocks"
import {
  ContactActions,
  StickyContactBar,
  type Contact,
} from "@/features/discovery/profile/contact-actions"
import {
  loadLookups,
  loadPublicProfile,
} from "@/features/discovery/profile/load-profile"
import {
  ProfileAbout,
  ProfileCredentials,
} from "@/features/discovery/profile/profile-about"
import { ProfileFacts } from "@/features/discovery/profile/profile-facts"
import { ProfileHero } from "@/features/discovery/profile/profile-hero"
import { ProfilePlaces } from "@/features/discovery/profile/profile-places"
import { fullName } from "@/features/discovery/profile/profile"
import { localizedLabel } from "@/lib/localized-label"

/** A specialist's public page; a 404 when there is no such verified specialist */
export async function ProfileView({
  username,
  locale,
}: {
  username: string
  locale: Locale
}) {
  const [profile, lookups] = await Promise.all([
    loadPublicProfile(username, locale),
    loadLookups(),
  ])
  if (!profile) notFound()
  const t = await getTranslations("PublicProfile")

  const specialty = lookups.specialties.find(
    (s) => s.id === profile.specialty_id
  )
  const conditions = (profile.treated_condition_ids ?? [])
    .map((id) => lookups.conditions.find((c) => c.id === id))
    .filter((c) => c !== undefined)
    .map((c) => localizedLabel(c, locale))
    .sort((a, b) => a.localeCompare(b, locale))
  const locations = profile.locations ?? []
  const contact: Contact = {
    whatsapp: profile.whatsapp_number ?? null,
    phone: (locations.find((l) => l.is_primary) ?? locations[0])?.phone ?? null,
  }
  const hasContact = Boolean(contact.whatsapp || contact.phone)

  return (
    <div className="flex flex-col gap-4 pb-24 sm:gap-5 md:pb-0">
      <ProfileHero
        profile={profile}
        specialty={specialty && localizedLabel(specialty, locale)}
        contact={contact}
      />
      <ProfileFacts profile={profile} />
      <ProfileAbout profile={profile} conditions={conditions} />
      <ProfilePlaces
        locations={locations}
        availabilities={profile.availabilities ?? []}
        countries={lookups.countries}
      />
      <ProfileCredentials credentials={profile.credentials ?? []} />
      {hasContact && (
        <Block
          tone="accent"
          className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between"
        >
          <div className="flex max-w-xl flex-col gap-3">
            <Display>
              {t("cta.title", { name: profile.first_name ?? "" })}
            </Display>
            <p className="text-lg text-pretty">
              {t("cta.description", { name: fullName(profile) })}
            </p>
          </div>
          <ContactActions contact={contact} tone="accent" />
        </Block>
      )}
      <StickyContactBar contact={contact} />
    </div>
  )
}

/** What search engines and link previews show for a profile */
export async function profileMetadata(username: string, locale: Locale) {
  const [profile, lookups] = await Promise.all([
    loadPublicProfile(username, locale),
    loadLookups(),
  ])
  if (!profile) return null
  const t = await getTranslations("PublicProfile")
  const specialty = lookups.specialties.find(
    (s) => s.id === profile.specialty_id
  )
  const name = fullName(profile)
  const subtitle =
    profile.title || (specialty && localizedLabel(specialty, locale))
  return {
    title: subtitle ? `${name}, ${subtitle}` : name,
    description:
      profile.headline ||
      t("metaDescription", { name, specialty: subtitle ?? "" }),
    image: profile.profile_picture_url ?? undefined,
  }
}
