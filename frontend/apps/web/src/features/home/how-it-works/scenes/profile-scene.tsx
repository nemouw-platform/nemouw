import { cn } from "@workspace/ui/lib/utils"
import { BadgeCheckIcon, UserRoundIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { appear, Arm, delay, FURNITURE, LINE, Sprout } from "./parts"

/** Step 2: the parent at the desk, reading a verified profile */
export function ProfileScene({ active }: { active: boolean }) {
  const t = useTranslations("Home.how.scene")

  return (
    <>
      <svg viewBox="0 0 600 500" className="absolute inset-0 size-full">
        <path d="M24 404 H576" className={LINE} />

        {/* A window */}
        <rect
          x="56"
          y="48"
          width="136"
          height="112"
          rx="6"
          className={FURNITURE}
        />
        <path d="M124 48 V160 M56 104 H192" className={LINE} />

        <Sprout
          kind="parent"
          x={128}
          y={150}
          width={150}
          height={176}
          look={[0.85, 0.25]}
          className="nm-bob-slow"
        />

        {/* The laptop, the hand on it, then the desk */}
        <rect
          x="304"
          y="166"
          width="196"
          height="136"
          rx="10"
          className={FURNITURE}
        />
        <path d="M286 318 L304 302 H500 L518 318 Z" className={FURNITURE} />
        <Arm kind="parent" d="M262 296 Q296 300 322 312" />
        <rect
          x="64"
          y="318"
          width="496"
          height="18"
          rx="8"
          className={FURNITURE}
        />
        <path d="M96 336 V402 M528 336 V402" className={LINE} />

        {/* A mug, still warm */}
        <path
          d="M92 282 C88 274 96 268 92 260"
          className={cn(LINE, "nm-steam")}
        />
        <path
          d="M102 282 C98 274 106 268 102 260"
          className={cn(LINE, "nm-steam")}
          style={{ animationDelay: "1.3s" }}
        />
        <rect
          x="84"
          y="290"
          width="26"
          height="28"
          rx="5"
          className="fill-warm stroke-foreground/70 [stroke-width:2.5]"
        />
        <path d="M110 298 C122 298 122 312 110 312" className={LINE} />

        {/* A small plant */}
        <g className="nm-sway">
          <ellipse
            cx="533"
            cy="270"
            rx="8"
            ry="17"
            transform="rotate(-20 533 270)"
            className="fill-brand-accent/80"
          />
          <ellipse
            cx="549"
            cy="268"
            rx="8"
            ry="17"
            transform="rotate(20 549 268)"
            className="fill-brand-accent/80"
          />
        </g>
        <rect
          x="526"
          y="284"
          width="30"
          height="34"
          rx="4"
          className={FURNITURE}
        />
      </svg>

      {/* The profile on the screen */}
      <div className="absolute top-[33.2%] left-[50.7%] flex h-[27.2%] w-[32.7%] flex-col justify-center gap-[1.4cqw] px-[2.4cqw]">
        <div className="flex items-center gap-[1.6cqw]">
          <span className="flex size-[7cqw] shrink-0 items-center justify-center rounded-full bg-secondary">
            <UserRoundIcon className="size-[3.6cqw] text-primary" />
          </span>
          <span className="flex min-w-0 flex-col gap-[0.8cqw]">
            <span className="block h-[1.5cqw] w-[13cqw] rounded-full bg-foreground/75" />
            <span className="truncate text-[2.1cqw] text-muted-foreground">
              {t("role")}
            </span>
          </span>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-[0.8cqw] self-start rounded-full bg-brand-accent px-[1.6cqw] py-[0.7cqw] text-[1.9cqw] font-semibold whitespace-nowrap text-brand-accent-foreground",
            appear(active)
          )}
          style={delay(active, 450)}
        >
          <BadgeCheckIcon className="size-[2.4cqw]" />
          {t("verified")}
        </span>
      </div>

      {/* What they treat */}
      <div className="absolute top-[9%] left-[40%] flex max-w-[56%] flex-wrap gap-[1.4cqw]">
        {[t("conditionA"), t("conditionB")].map((condition, index) => (
          <span
            key={condition}
            className={cn(
              "rounded-full bg-card px-[2.2cqw] py-[1cqw] text-[2.4cqw] font-semibold shadow-md",
              appear(active)
            )}
            style={delay(active, 700 + index * 150)}
          >
            {condition}
          </span>
        ))}
      </div>
    </>
  )
}
