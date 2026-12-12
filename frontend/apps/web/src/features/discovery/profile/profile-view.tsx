import type { Locale } from "@workspace/i18n"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"

import type { Contact } from "@/features/discovery/profile/contact-actions"
import { loadLookups } from "@/features/discovery/load-lookups"
import { ProfileEvents } from "@/features/discovery/profile/events/profile-events"
import { loadPublicProfile } from "@/features/discovery/profile/load-profile"
import {
  ProfileAbout,
  ProfileCredentials,
} from "@/features/discovery/profile/profile-about"
import { ProfileFacts } from "@/features/discovery/profile/profile-facts"
import { ProfileHero } from "@/features/discovery/profile/profile-hero"
import { ProfilePlaces } from "@/features/discovery/profile/profile-places"
import { FloatingContactCard } from "@/features/discovery/profile/floating-contact-card"
import {
  formatRange,
  fullName,
  priceFormat,
} from "@/features/discovery/profile/profile"
import { localizedLabel } from "@workspace/i18n"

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
  const sessionPrice = formatRange(
    profile.session_price_min,
    profile.session_price_max,
    priceFormat(locale, profile.price_currency),
    {
      from: (value) => t("facts.from", { value }),
      upTo: (value) => t("facts.upTo", { value }),
    }
  )
  const locations = profile.locations ?? []
  const contact: Contact = {
    whatsapp: profile.whatsapp_number ?? null,
    phone: (locations.find((l) => l.is_primary) ?? locations[0])?.phone ?? null,
  }

  return (
    // Counts the view and WhatsApp taps for the specialist's statistics
    <ProfileEvents username={username}>
      {/* Room at the bottom for the floating contact card */}
      <div className="flex flex-col gap-4 pb-28 sm:gap-5">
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
        <FloatingContactCard
          contact={contact}
          name={fullName(profile)}
          photo={profile.profile_picture_url ?? null}
          price={
            sessionPrice && t("contact.perSession", { price: sessionPrice })
          }
        />
      </div>
    </ProfileEvents>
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
