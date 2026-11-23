import type { PublicCredential, SpecialistPublicProfile } from "@workspace/api"
import { BadgeCheckIcon, GraduationCapIcon } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { useFormatter, useTranslations } from "next-intl"

import { Block, Display, Pill } from "@/components/public/blocks"

/** The bio, beside the conditions they treat */
export function ProfileAbout({
  profile,
  conditions,
}: {
  profile: SpecialistPublicProfile
  /** The treated conditions' names, in the page's language */
  conditions: string[]
}) {
  const t = useTranslations("PublicProfile")
  if (!profile.bio && conditions.length === 0) return null

  return (
    <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      {profile.bio && (
        <Block tone="card" className="flex flex-col gap-5">
          <Display>{t("about", { name: profile.first_name ?? "" })}</Display>
          <p
            // The bio may be in another language than the page
            lang={profile.locale}
            dir="auto"
            className="text-lg leading-relaxed text-pretty whitespace-pre-line"
          >
            {profile.bio}
          </p>
        </Block>
      )}
      {conditions.length > 0 && (
        <Block tone="accent" className="flex flex-col gap-5">
          <Display>{t("conditions")}</Display>
          <ul className="flex flex-wrap gap-2">
            {conditions.map((condition) => (
              <li key={condition}>
                <Pill className="bg-white/70 text-brand-accent-foreground">
                  {condition}
                </Pill>
              </li>
            ))}
          </ul>
        </Block>
      )}
    </div>
  )
}

/** The credentials their syndicate verified */
export function ProfileCredentials({
  credentials,
}: {
  credentials: PublicCredential[]
}) {
  const t = useTranslations("PublicProfile.credentials")
  const tTypes = useTranslations("Credentials.types")
  const format = useFormatter()
  if (credentials.length === 0) return null

  return (
    <Block tone="warm" className="flex flex-col gap-6">
      <Display>{t("title")}</Display>
      <ul
        className={cn("grid gap-3", credentials.length > 1 && "sm:grid-cols-2")}
      >
        {credentials.map((credential, index) => (
          <li
            key={`${credential.title}-${index}`}
            className="flex gap-4 rounded-[1.5rem] bg-card p-5 text-card-foreground"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-brand dark:text-brand-accent">
              <GraduationCapIcon aria-hidden className="size-6" />
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-lg leading-snug font-bold">
                {credential.title}
              </p>
              <p className="text-sm text-muted-foreground">
                {[
                  credential.credential_type &&
                    tTypes(credential.credential_type),
                  credential.issuing_organization,
                  credential.issue_date &&
                    format.dateTime(new Date(credential.issue_date), {
                      year: "numeric",
                      timeZone: "UTC",
                    }),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {credential.verified_by_syndicate?.name && (
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-brand dark:text-brand-accent">
                  <BadgeCheckIcon aria-hidden className="size-4 shrink-0" />
                  {t("verifiedBy", {
                    syndicate: credential.verified_by_syndicate.name,
                  })}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Block>
  )
}
