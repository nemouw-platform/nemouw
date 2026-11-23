import type { Locale } from "@workspace/i18n"
import type { Metadata } from "next"
import { Suspense } from "react"

import { Navbar } from "@/components/navbar"
import { SiteHeader } from "@/components/site-header"
import { ProfileSkeleton } from "@/features/discovery/profile/profile-skeleton"
import {
  profileMetadata,
  ProfileView,
} from "@/features/discovery/profile/profile-view"

type Props = PageProps<"/[locale]/specialists/[username]">

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, username } = await params
  const meta = await profileMetadata(username, locale as Locale)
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
    <>
      {/* The bar reads the path, which is only known per request here */}
      <Suspense fallback={<SiteHeader>{null}</SiteHeader>}>
        <Navbar />
      </Suspense>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <Suspense fallback={<ProfileSkeleton />}>
          <Profile params={params} />
        </Suspense>
      </main>
    </>
  )
}

async function Profile({ params }: Pick<Props, "params">) {
  const { locale, username } = await params
  return <ProfileView username={username} locale={locale as Locale} />
}
