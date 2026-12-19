import { cn } from "@workspace/ui/lib/utils"
import {
  BadgeCheckIcon,
  MapPinIcon,
  SearchIcon,
  UserRoundIcon,
} from "lucide-react"
import { useTranslations } from "next-intl"

import { appear, Arm, delay, FURNITURE, LINE, Phone, Sprout } from "./parts"

/** Step 1: a parent and child on the sofa, searching on a phone */
export function SearchScene({ active }: { active: boolean }) {
  const t = useTranslations("Home.how.scene")

  return (
    <>
      <svg viewBox="0 0 600 500" className="absolute inset-0 size-full">
        <path d="M24 404 H576" className={LINE} />

        {/* A picture on the wall */}
        <rect
          x="372"
          y="44"
          width="116"
          height="84"
          rx="4"
          className={FURNITURE}
        />
        <rect x="384" y="56" width="92" height="60" rx="2" className={LINE} />
        <path d="M392 108 L414 84 L430 100 L444 90 L468 108" className={LINE} />
        <circle cx="452" cy="74" r="6" className="fill-brand-accent/70" />

        {/* A plant */}
        <g className="nm-sway">
          <path
            d="M90 344 C86 300 70 282 54 270 M90 344 C94 300 112 276 130 266 M90 344 V256"
            className={LINE}
          />
          <ellipse
            cx="52"
            cy="262"
            rx="20"
            ry="9"
            transform="rotate(-30 52 262)"
            className="fill-brand-accent/80"
          />
          <ellipse
            cx="132"
            cy="258"
            rx="20"
            ry="9"
            transform="rotate(30 132 258)"
            className="fill-brand-accent/80"
          />
          <ellipse
            cx="90"
            cy="244"
            rx="9"
            ry="18"
            className="fill-brand-accent/80"
          />
        </g>
        <path d="M56 404 L64 344 H116 L124 404 Z" className={FURNITURE} />

        {/* The sofa's back, then who sits on it, then its seat */}
        <rect
          x="160"
          y="212"
          width="372"
          height="110"
          rx="28"
          className={FURNITURE}
        />
        <Sprout
          kind="child"
          x={222}
          y={206}
          width={92}
          height={150}
          look={[0.8, 0.4]}
          blinkDelay={1.2}
          className="nm-bob"
        />
        <Sprout
          kind="parent"
          x={372}
          y={124}
          width={150}
          height={230}
          look={[-0.8, 0.45]}
        />
        <Phone cx={338} cy={246} angle={-10} />
        <Arm kind="parent" d="M386 300 Q350 304 346 278" />
        <Arm kind="child" d="M306 296 Q320 288 322 270" />
        <path
          d="M338 184 L341 192 L349 195 L341 198 L338 206 L335 198 L327 195 L335 192 Z"
          className="nm-twinkle fill-brand-accent"
        />
        <rect
          x="146"
          y="304"
          width="400"
          height="64"
          rx="20"
          className={FURNITURE}
        />
        <path d="M346 312 V360" className={LINE} />
        <rect
          x="118"
          y="262"
          width="58"
          height="110"
          rx="26"
          className={FURNITURE}
        />
        <rect
          x="516"
          y="262"
          width="58"
          height="110"
          rx="26"
          className={FURNITURE}
        />
        <path d="M156 372 V402 M536 372 V402" className={LINE} />
      </svg>

      {/* What they search, and the specialists it finds */}
      <div
        className={cn(
          "absolute top-[5%] left-[4%] flex max-w-[62%] items-center gap-[1.6cqw] rounded-full bg-card py-[1.4cqw] ps-[2.6cqw] pe-[1.4cqw] text-[2.7cqw] shadow-lg",
          appear(active)
        )}
        style={delay(active, 150)}
      >
        <SearchIcon className="size-[3cqw] shrink-0 text-muted-foreground" />
        <span className="truncate font-bold">{t("query")}</span>
        <span className="inline-flex shrink-0 items-center gap-[0.8cqw] rounded-full bg-secondary px-[1.8cqw] py-[0.6cqw] text-[2.3cqw]">
          <MapPinIcon className="size-[2.4cqw]" />
          {t("place")}
        </span>
      </div>
      <div className="absolute top-[19%] left-[8%] flex gap-[2cqw]">
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className={cn(
              "relative flex size-[9cqw] items-center justify-center rounded-full bg-card shadow-md",
              appear(active)
            )}
            style={delay(active, 450 + index * 150)}
          >
            <UserRoundIcon className="size-[4.4cqw] text-primary" />
            <BadgeCheckIcon className="absolute -end-[0.6cqw] -bottom-[0.4cqw] size-[3.6cqw] rounded-full bg-card text-brand-accent" />
          </span>
        ))}
      </div>
    </>
  )
}
