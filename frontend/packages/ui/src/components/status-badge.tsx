import { Badge } from "@workspace/ui/components/badge"
import {
  BadgeCheckIcon,
  BanIcon,
  CircleCheckIcon,
  CircleXIcon,
  ClockIcon,
  MailIcon,
  Trash2Icon,
} from "lucide-react"

/** Review states: a profile's (pending, active, rejected) and a credential's (verified for active) */
export type ReviewStatus = "pending" | "active" | "verified" | "rejected"

const STATUS = {
  pending: { icon: ClockIcon, variant: "secondary" },
  active: { icon: BadgeCheckIcon, variant: "default" },
  verified: { icon: BadgeCheckIcon, variant: "default" },
  rejected: { icon: CircleXIcon, variant: "destructive" },
} as const

/** Where a review stands, as an icon and a short label */
export function StatusBadge({
  status,
  children,
}: {
  status: ReviewStatus
  /** The label, e.g. "Pending" */
  children: React.ReactNode
}) {
  const { icon: Icon, variant } = STATUS[status]
  return (
    <Badge variant={variant}>
      <Icon data-icon="inline-start" />
      {children}
    </Badge>
  )
}

/** An account's states: invited (pending), active, suspended, deleted */
export type AccountStatus = "pending" | "active" | "suspended" | "deleted"

const ACCOUNT_STATUS = {
  pending: { icon: MailIcon, variant: "secondary" },
  active: { icon: CircleCheckIcon, variant: "outline" },
  suspended: { icon: BanIcon, variant: "destructive" },
  deleted: { icon: Trash2Icon, variant: "outline" },
} as const

/** Whether an account can be used, as an icon and a short label */
export function AccountStatusBadge({
  status,
  children,
}: {
  status: AccountStatus
  /** The label, e.g. "Suspended" */
  children: React.ReactNode
}) {
  const { icon: Icon, variant } = ACCOUNT_STATUS[status]
  return (
    <Badge variant={variant}>
      <Icon data-icon="inline-start" />
      {children}
    </Badge>
  )
}
