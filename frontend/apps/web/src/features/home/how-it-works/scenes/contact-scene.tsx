import { cn } from "@workspace/ui/lib/utils"
import { useTranslations } from "next-intl"

import { WhatsappIcon } from "@/components/public/whatsapp-icon"

import { appear, Arm, delay, LINE, Phone, Sprout } from "./parts"

const FLAG_COLORS = ["fill-highlight", "fill-brand-accent", "fill-warm"]

/** Where the bunting's string is, along the wall (a gentle curve) */
function stringY(x: number) {
  const t = x / 600
  return 14 + 2 * t * (1 - t) * 48
}

/** Step 3: the child plays while the parent messages the specialist */
export function ContactScene({ active }: { active: boolean }) {
  const t = useTranslations("Home.how.scene")

  return (
    <>
      <svg viewBox="0 0 600 500" className="absolute inset-0 size-full">
        {/* Bunting along the wall */}
        <path d="M0 14 Q300 62 600 14" className={LINE} />
        {[60, 140, 220, 300, 380, 460, 540].map((x, index) => {
          const y = stringY(x)
          return (
            <path
              key={x}
              d={`M${x - 13} ${y} L${x + 13} ${y} L${x} ${y + 26} Z`}
              className={cn(
                FLAG_COLORS[index % FLAG_COLORS.length],
                "stroke-foreground/70 [stroke-width:2] [stroke-linejoin:round]"
              )}
            />
          )
        })}

        <path d="M24 404 H576" className={LINE} />
        <ellipse
          cx="300"
          cy="416"
          rx="262"
          ry="30"
          className="fill-highlight/20 stroke-foreground/70 [stroke-width:2.5]"
        />

        {/* The child and the blocks */}
        <Sprout
          kind="child"
          x={120}
          y={292}
          width={96}
          height={118}
          look={[0.8, 0.5]}
          blinkDelay={0.8}
          className="nm-bob"
        />
        <rect
          x="232"
          y="374"
          width="36"
          height="36"
          rx="6"
          className="fill-highlight stroke-foreground/70 [stroke-width:2.5]"
        />
        <rect
          x="272"
          y="374"
          width="36"
          height="36"
          rx="6"
          className="fill-brand-accent stroke-foreground/70 [stroke-width:2.5]"
        />
        <rect
          x="252"
          y="336"
          width="36"
          height="36"
          rx="6"
          className="nm-wobble fill-warm stroke-foreground/70 [stroke-width:2.5]"
        />
        <Arm kind="child" d="M206 372 Q228 354 248 352" />
        <path
          d="M330 318 C308 302 312 284 324 286 C328 287 330 291 330 294 C330 291 332 287 336 286 C348 284 352 302 330 318 Z"
          className="nm-twinkle fill-highlight"
        />

        {/* The parent, on the phone */}
        <Sprout
          kind="parent"
          x={388}
          y={176}
          width={150}
          height={234}
          look={[-0.7, -0.2]}
          blinkDelay={2}
        />
        <Phone cx={366} cy={248} angle={12} />
        <Arm kind="parent" d="M400 326 Q366 324 368 290" />
      </svg>

      {/* The conversation */}
      <p
        className={cn(
          "absolute top-[13%] right-[5%] flex max-w-[60%] items-start gap-[1.2cqw] rounded-[2.6cqw] rounded-br-[0.6cqw] bg-whatsapp px-[2.4cqw] py-[1.6cqw] text-[2.4cqw] text-whatsapp-foreground shadow-md",
          appear(active)
        )}
        style={delay(active, 200)}
      >
        <WhatsappIcon className="mt-[0.3cqw] size-[2.8cqw] shrink-0" />
        {t("message")}
      </p>
      <p
        className={cn(
          "absolute top-[32%] left-[5%] max-w-[54%] rounded-[2.6cqw] rounded-bl-[0.6cqw] bg-card px-[2.4cqw] py-[1.6cqw] text-[2.4cqw] shadow-md",
          appear(active)
        )}
        style={delay(active, 1000)}
      >
        {t("reply")}
      </p>
    </>
  )
}
