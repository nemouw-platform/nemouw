"use client"

import type { SyndicateStaffResponse } from "@workspace/api"
import { generalErrorMessage } from "@workspace/auth/forms"
import { Button } from "@workspace/ui/components/button"
import { DataList } from "@workspace/ui/components/data-list"
import { UserPlusIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import * as React from "react"

import { FormDialog } from "../components/form-dialog"
import { LoadError } from "../components/load-error"
import { StaffCard } from "./staff-card"
import { EmailForm, InviteForm, staffName, TitleForm } from "./staff-forms"
import { useStaff } from "./use-staff"

/** What the popup shows: the invite form, or one member's title or email */
type Editing =
  | { kind: "invite" }
  | { kind: "title"; member: SyndicateStaffResponse }
  | { kind: "email"; member: SyndicateStaffResponse }

interface StaffManagerProps {
  syndicateId: string
  /** The signed-in member's own staff id, to mark their row */
  currentStaffId?: string
  /** Invite, rename and remove (the owner, admins) */
  canManage: boolean
  /** Also fix a pending invite's email and hand over ownership (admins) */
  canAdminister?: boolean
  /** The heading above the list, given the invite button (null when not allowed) */
  header: (invite: React.ReactNode) => React.ReactNode
}

/**
 * A syndicate's staff: the list, and the popups that invite, rename and
 * fix them. The owner first, then everyone as they joined.
 */
export function StaffManager({
  syndicateId,
  currentStaffId,
  canManage,
  canAdminister = false,
  header,
}: StaffManagerProps) {
  const t = useTranslations("Staff")
  const tFormErrors = useTranslations("Form.errors")
  const load = useStaff(syndicateId)
  const [editing, setEditing] = React.useState<Editing | null>(null)
  const close = () => setEditing(null)
  const owner = load.staff?.find((member) => member.is_owner)
  const saved = (member: SyndicateStaffResponse) => {
    load.replaced(member)
    close()
  }

  const invite = canManage ? (
    <Button onClick={() => setEditing({ kind: "invite" })}>
      <UserPlusIcon data-icon="inline-start" />
      {t("invite")}
    </Button>
  ) : null

  return (
    <>
      {header(invite)}
      {load.failed ? (
        <LoadError
          message={generalErrorMessage(load.error, tFormErrors)}
          onRetry={load.retry}
        />
      ) : (
        <DataList
          label={t("list")}
          loading={!load.staff}
          items={load.staff ?? []}
          getKey={(member) => member.id ?? ""}
          className="gap-3"
          renderCard={(member) => (
            <StaffCard
              member={member}
              isYou={member.id === currentStaffId}
              canManage={canManage}
              canAdminister={canAdminister}
              ownerName={owner ? staffName(owner) : ""}
              onEdit={() => setEditing({ kind: "title", member })}
              onEditEmail={() => setEditing({ kind: "email", member })}
              onRemoved={load.removed}
              onOwnerChanged={load.retry}
            />
          )}
        />
      )}
      <FormDialog open={editing !== null} onClose={close}>
        {editing?.kind === "invite" && (
          <InviteForm
            syndicateId={syndicateId}
            onSaved={(member) => {
              load.added(member)
              close()
            }}
            onCancel={close}
          />
        )}
        {editing?.kind === "title" && (
          <TitleForm
            key={editing.member.id}
            syndicateId={syndicateId}
            member={editing.member}
            onSaved={saved}
            onCancel={close}
          />
        )}
        {editing?.kind === "email" && (
          <EmailForm
            key={editing.member.id}
            syndicateId={syndicateId}
            member={editing.member}
            onSaved={saved}
            onCancel={close}
          />
        )}
      </FormDialog>
    </>
  )
}
