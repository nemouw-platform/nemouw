import { cn } from "@workspace/ui/lib/utils"
import { UserRoundIcon } from "lucide-react"
import { useTranslations } from "next-intl"

/** What it needs of a specialist: a profile, or a row of the queue */
interface Identifiable {
  username?: string
  first_name?: string
  last_name?: string
  syndicate_member_number?: string
  profile_picture_url?: string | null
}

/**
 * Who a specialist is, as far as reviewers can tell: their photo and name
 * (when known), username and member number
 */
export function SpecialistIdentity({
  specialist,
  size = "default",
}: {
  specialist: Identifiable | undefined
  size?: "default" | "lg"
}) {
  const t = useTranslations("Syndicate.specialist")
  const photo = specialist?.profile_picture_url
  const frame = size === "lg" ? "size-16" : "size-11"
  const name = [specialist?.first_name, specialist?.last_name]
    .filter(Boolean)
    .join(" ")
  const username = (
    <span dir="ltr">@{specialist?.username ?? "…"}</span>
  )
  const memberNumber = t("memberNumber", {
    number: specialist?.syndicate_member_number ?? "—",
  })

  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        className={cn(
          "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted ring-1 ring-foreground/10",
          frame
        )}
      >
        {photo ? (
          // A CDN image, shown small
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="size-full object-cover" />
        ) : (
          <UserRoundIcon
            aria-hidden
            className="size-1/2 text-muted-foreground"
          />
        )}
      </span>
      <span className="flex min-w-0 flex-col">
        <span
          className={cn(
            "truncate text-start font-medium",
            size === "lg" && "text-lg"
          )}
        >
          {name || username}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {name ? (
            <>
              {username} · {memberNumber}
            </>
          ) : (
            memberNumber
          )}
        </span>
      </span>
    </div>
  )
}
