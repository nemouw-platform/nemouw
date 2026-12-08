import { cn } from "@workspace/ui/lib/utils"
import { UserRoundIcon } from "lucide-react"

/**
 * A specialist's round photo, or a soft person icon until they add one.
 * `className` sets its size (and any ring).
 */
export function SpecialistPhoto({
  src,
  alt = "",
  lazy = false,
  className,
}: {
  src: string | null | undefined
  /** Their name where the photo stands for them; "" beside their name */
  alt?: string
  /** Below the fold, e.g. in a list of results */
  lazy?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        "relative block shrink-0 overflow-hidden rounded-full bg-secondary",
        className
      )}
    >
      {src ? (
        // CDN images the backend resized; next/image adds nothing here
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={lazy ? "lazy" : undefined}
          className="size-full object-cover"
        />
      ) : (
        <UserRoundIcon
          aria-hidden
          // A soft purple; a light lavender on the dark theme's darker circle
          className="absolute inset-0 m-auto size-1/2 text-brand/50 dark:text-foreground/60"
        />
      )}
    </span>
  )
}
