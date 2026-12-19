import { cn } from "@workspace/ui/lib/utils"

/*
 * The public site's look: large blocks of one color with generous rounded
 * corners, very bold tight headlines, and pill-shaped chips and buttons.
 * Pages are built from these so they all share it.
 */

export const BLOCK_TONES = {
  /** The logo purple, white text: the one block a page leads with */
  brand: "bg-brand text-brand-foreground",
  /** The secondary violet, white text: calls to action, highlights */
  highlight: "bg-highlight text-highlight-foreground",
  /** White (dark gray in dark mode): content */
  card: "bg-card text-card-foreground",
  /** Warm off-white: quiet facts */
  warm: "bg-warm text-foreground",
  /** Lavender: quiet facts */
  soft: "bg-secondary text-foreground",
  /** The logo's leaf green */
  leaf: "bg-brand-accent text-brand-accent-foreground",
} as const

export type BlockTone = keyof typeof BLOCK_TONES

/** A rounded block of one color; the page's sections are made of these */
export function Block({
  tone = "card",
  className,
  ...props
}: React.ComponentProps<"section"> & { tone?: BlockTone }) {
  return (
    <section
      className={cn(
        "rounded-[2rem] p-6 sm:rounded-[2.5rem] sm:p-10",
        BLOCK_TONES[tone],
        className
      )}
      {...props}
    />
  )
}

const DISPLAY_SIZES = {
  /** The page's h1 (Arabic's taller letters and dots need more room) */
  xl: "text-4xl sm:text-6xl lg:text-7xl leading-[0.95] rtl:leading-[1.45]",
  /** A section's title */
  lg: "text-3xl sm:text-4xl leading-tight",
  /** A big figure in a fact tile */
  md: "text-2xl min-[420px]:text-3xl sm:text-4xl leading-none",
} as const

/**
 * A very bold, tightly set headline. Arabic keeps its normal spacing:
 * its letters join, and squeezing them blurs the joins.
 */
export function Display({
  as: Tag = "h2",
  size = "lg",
  className,
  ...props
}: React.ComponentProps<"h2"> & {
  as?: "h1" | "h2" | "h3" | "p"
  size?: keyof typeof DISPLAY_SIZES
}) {
  return (
    <Tag
      className={cn(
        "font-extrabold tracking-[-0.035em] text-balance rtl:tracking-normal",
        DISPLAY_SIZES[size],
        className
      )}
      {...props}
    />
  )
}

/** A rounded chip: a condition, a fact, a status */
export function Pill({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium [&_svg]:size-4 [&_svg]:shrink-0",
        className
      )}
      {...props}
    />
  )
}

const PILL_BUTTON_TONES = {
  /** White, on a colored block */
  light: "bg-white text-brand hover:bg-white/90",
  /** Near-black: on the page */
  dark: "bg-foreground text-background hover:bg-foreground/85",
  /** WhatsApp's green, for chatting on WhatsApp */
  whatsapp: "bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90",
  /** Outlined, for the second action on a colored block */
  ghost: "ring-2 ring-current/35 hover:bg-white/10",
} as const

export type PillTone = keyof typeof PILL_BUTTON_TONES

/** The big rounded button's look, for links of any kind (the site's own too) */
export function pillButtonClass(tone: PillTone = "dark", className?: string) {
  return cn(
    "inline-flex h-13 items-center justify-center gap-2 rounded-full px-7 text-base font-bold whitespace-nowrap transition-colors outline-none focus-visible:ring-4 focus-visible:ring-ring/50 [&_svg]:size-5 [&_svg]:shrink-0",
    PILL_BUTTON_TONES[tone],
    className
  )
}

/** The public site's big rounded button, as a link (calls, chats, maps) */
export function PillLink({
  tone = "dark",
  className,
  ...props
}: React.ComponentProps<"a"> & { tone?: PillTone }) {
  return <a className={pillButtonClass(tone, className)} {...props} />
}
