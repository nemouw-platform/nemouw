import { Badge } from "@workspace/ui/components/badge"
import { ArchiveIcon } from "lucide-react"

/** On a catalog item no one can pick any more */
export function RetiredBadge({ children }: { children: React.ReactNode }) {
  return (
    <Badge variant="secondary">
      <ArchiveIcon data-icon="inline-start" />
      {children}
    </Badge>
  )
}
