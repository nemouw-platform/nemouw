import { cn } from "@workspace/ui/lib/utils"

/*
 * The pieces the "How it works" pictures are drawn with, on a 600 × 500
 * grid: Nemouw's characters (a rounded body with the logo's sprout on its
 * head), what they hold, the thin line the rooms are drawn in, and the
 * small idle movements.
 */

/** The room's thin outlines, in the text color of the theme */
export const LINE =
  "fill-none stroke-foreground/70 [stroke-width:2.5] [stroke-linecap:round] [stroke-linejoin:round]"

/** A piece of furniture: outlined, filled so it hides what is behind it */
export const FURNITURE =
  "fill-card stroke-foreground/70 [stroke-width:2.5] [stroke-linejoin:round]"

type Kind = "parent" | "child"

const BODY: Record<
  Kind,
  { body: string; arm: string; sprout: string; leaf: string }
> = {
  parent: {
    body: "fill-highlight",
    arm: "stroke-highlight",
    sprout: "stroke-brand-accent",
    leaf: "fill-brand-accent",
  },
  child: {
    body: "fill-brand-accent",
    arm: "stroke-brand-accent",
    sprout: "stroke-highlight",
    leaf: "fill-highlight",
  },
}

/**
 * One of Nemouw's characters: `x`, `y` its body's top left, `look` where
 * its eyes turn (-1 to 1, across and down). The bottom of the body may hide
 * behind furniture drawn after it.
 */
export function Sprout({
  kind,
  x,
  y,
  width,
  height,
  look = [0, 0],
  blinkDelay = 0,
  className,
}: {
  kind: Kind
  x: number
  y: number
  width: number
  height: number
  look?: readonly [number, number]
  blinkDelay?: number
  className?: string
}) {
  const colors = BODY[kind]
  const r = width / 2
  const cx = x + r
  const eyeY = y + r * 0.82
  const gap = width * 0.17
  const eye = { rx: width * 0.09, ry: width * 0.078 }
  const leaf = width * 0.17
  const stemTop = y - width * 0.13

  return (
    <g className={className}>
      <path
        d={`M${cx} ${y + 4} V${stemTop}`}
        className={cn(
          "fill-none [stroke-width:4] [stroke-linecap:round]",
          colors.sprout
        )}
      />
      <ellipse
        cx={cx - leaf / 2}
        cy={stemTop}
        rx={leaf / 2}
        ry={leaf / 4.4}
        transform={`rotate(28 ${cx} ${stemTop})`}
        className={colors.leaf}
      />
      <ellipse
        cx={cx + leaf / 2}
        cy={stemTop}
        rx={leaf / 2}
        ry={leaf / 4.4}
        transform={`rotate(-28 ${cx} ${stemTop})`}
        className={colors.leaf}
      />
      <path
        d={`M${x} ${y + height} V${y + r} A${r} ${r} 0 0 1 ${x + width} ${y + r} V${y + height} Z`}
        className={colors.body}
      />
      <g className="nm-blink" style={{ animationDelay: `${blinkDelay}s` }}>
        {[-1, 1].map((side) => (
          <g key={side}>
            <ellipse
              cx={cx + side * gap}
              cy={eyeY}
              rx={eye.rx}
              ry={eye.ry}
              className="fill-white"
            />
            <circle
              cx={cx + side * gap + look[0] * eye.rx * 0.42}
              cy={eyeY + look[1] * eye.ry * 0.38}
              r={width * 0.045}
              className="fill-black"
            />
          </g>
        ))}
      </g>
      <path
        d={`M${cx - width * 0.1} ${eyeY + width * 0.16} Q${cx} ${eyeY + width * 0.25} ${cx + width * 0.1} ${eyeY + width * 0.16}`}
        className="fill-none stroke-black [stroke-width:3] [stroke-linecap:round]"
      />
    </g>
  )
}

/** A character's arm, a thick rounded stroke: its end is the hand */
export function Arm({ kind, d }: { kind: Kind; d: string }) {
  return (
    <path
      d={d}
      className={cn(
        "fill-none [stroke-width:13] [stroke-linecap:round]",
        BODY[kind].arm
      )}
    />
  )
}

/** A phone, its screen toward us */
export function Phone({
  cx,
  cy,
  angle = 0,
}: {
  cx: number
  cy: number
  angle?: number
}) {
  return (
    <g transform={`rotate(${angle} ${cx} ${cy})`}>
      <rect
        x={cx - 22}
        y={cy - 38}
        width={44}
        height={76}
        rx={9}
        className="fill-brand"
      />
      <rect
        x={cx - 18}
        y={cy - 33}
        width={36}
        height={64}
        rx={5}
        className="fill-card"
      />
      <rect
        x={cx - 12}
        y={cy - 26}
        width={24}
        height={6}
        rx={3}
        className="fill-highlight/60"
      />
      <rect
        x={cx - 12}
        y={cy - 15}
        width={24}
        height={4}
        rx={2}
        className="fill-muted-foreground/35"
      />
      <rect
        x={cx - 12}
        y={cy - 7}
        width={17}
        height={4}
        rx={2}
        className="fill-muted-foreground/35"
      />
      <rect
        x={cx - 12}
        y={cy + 1}
        width={21}
        height={4}
        rx={2}
        className="fill-muted-foreground/35"
      />
    </g>
  )
}

/** The idle movements; none for visitors who ask for less motion */
export function SceneMotion() {
  return (
    <style>{`
@media (prefers-reduced-motion: no-preference) {
  .nm-blink { transform-box: fill-box; transform-origin: center; animation: nm-blink 4.6s infinite; }
  .nm-bob { animation: nm-bob 3.2s ease-in-out infinite; }
  .nm-bob-slow { animation: nm-bob 4.4s ease-in-out infinite; }
  .nm-sway { transform-box: fill-box; transform-origin: 50% 100%; animation: nm-sway 5s ease-in-out infinite; }
  .nm-wobble { transform-box: fill-box; transform-origin: 50% 100%; animation: nm-wobble 2.6s ease-in-out infinite; }
  .nm-steam { animation: nm-steam 2.8s ease-in-out infinite; }
  .nm-twinkle { transform-box: fill-box; transform-origin: center; animation: nm-twinkle 2.2s ease-in-out infinite; }
}
@keyframes nm-blink { 0%, 90%, 100% { transform: scaleY(1); } 94% { transform: scaleY(0.1); } }
@keyframes nm-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
@keyframes nm-sway { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
@keyframes nm-wobble { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(4deg); } }
@keyframes nm-steam { 0% { opacity: 0; transform: translateY(6px); } 40% { opacity: 0.8; } 100% { opacity: 0; transform: translateY(-12px); } }
@keyframes nm-twinkle { 0%, 100% { transform: scale(0.6); opacity: 0.4; } 50% { transform: scale(1); opacity: 1; } }
`}</style>
  )
}

/** A part laid over the picture: in when its step shows, a little lower and unseen otherwise */
export function appear(active: boolean) {
  return cn(
    "transition duration-500 ease-out motion-reduce:transition-none",
    active
      ? "translate-y-0 scale-100 opacity-100"
      : "translate-y-3 scale-95 opacity-0"
  )
}

/** Delays a part's entrance (only on the way in) */
export function delay(active: boolean, ms: number): React.CSSProperties {
  return { transitionDelay: active ? `${ms}ms` : "0ms" }
}
