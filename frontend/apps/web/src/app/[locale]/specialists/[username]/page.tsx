import type { Locale } from "@workspace/i18n"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { PublicPage } from "@/components/public/public-page"
import { readUsername } from "@/features/discovery/profile/profile"
import { ProfileSkeleton } from "@/features/discovery/profile/profile-skeleton"
import {
  profileMetadata,
  ProfileView,
} from "@/features/discovery/profile/profile-view"
import { redirect } from "@/i18n/navigation"

type Props = PageProps<"/[locale]/specialists/[username]">

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, username } = await params
  const name = readUsername(username)
  const meta = name && (await profileMetadata(name.username, locale as Locale))
  if (!meta) return {}
  return {
    title: meta.title,
    description: meta.description,
    openGraph: {
      type: "profile",
      title: meta.title,
      description: meta.description,
      images: meta.image ? [meta.image] : undefined,
    },
  }
}

/** /specialists/[username]: a verified specialist's public page */
export default function SpecialistPage({ params }: Props) {
  return (
    <PublicPage>
      <Suspense fallback={<ProfileSkeleton />}>
        <Profile params={params} />
      </Suspense>
    </PublicPage>
  )
}

async function Profile({ params }: Pick<Props, "params">) {
  const { locale, username } = await params
  const name = readUsername(username)
  // Not a possible username: no need to ask the backend
  if (!name) notFound()
  // "/specialists/@Rana.H" -> "/specialists/rana.h"
  if (!name.canonical) {
    redirect({
      href: `/specialists/${name.username}`,
      locale: locale as Locale,
    })
  }
  return <ProfileView username={name.username} locale={locale as Locale} />
}
