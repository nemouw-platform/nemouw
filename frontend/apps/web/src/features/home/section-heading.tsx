import { cn } from "@workspace/ui/lib/utils"

import { Display } from "@/components/public/blocks"

/** A home section's small label, its title and an optional sentence */
export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  className,
}: {
  /** The title's id, for the section's aria-labelledby */
  id: string
  eyebrow: string
  title: string
  description?: string
  className?: string
}) {
  return (
    <div className={cn("flex max-w-2xl flex-col gap-3", className)}>
      <p className="text-sm font-bold tracking-wide text-primary uppercase">
        {eyebrow}
      </p>
      <Display id={id}>{title}</Display>
      {description && (
        <p className="text-lg text-pretty text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  )
}
