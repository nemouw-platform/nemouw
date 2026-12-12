import { cn } from "cn"

interface PageHeaderProps {
  title: React.ReactNode
  description?: React.ReactNode
  /** Shown at the end of the title row, e.g. a status badge */
  action?: React.ReactNode
  /** h2 for a section further down the page, under its h1 */
  level?: 1 | 2
}

/** The page's h1 (or a section's h2) and the helper line under it */
export function PageHeader({
  title,
  description,
  action,
  level = 1,
}: PageHeaderProps) {
  const Heading = level === 1 ? "h1" : "h2"
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Heading
          className={cn(
            "font-semibold tracking-tight text-balance",
            level === 1 ? "text-2xl" : "text-lg"
          )}
        >
          {title}
        </Heading>
        {action}
      </div>
      {description && (
        <p className="text-sm text-pretty text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  )
}
