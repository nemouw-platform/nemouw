"use client"

import { generalErrorMessage } from "@workspace/auth/forms"
import { Button } from "@workspace/ui/components/button"
import { DataList, EmptyState } from "@workspace/ui/components/data-list"
import { SearchField } from "@workspace/ui/components/search-field"
import { PlusIcon, type LucideIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import * as React from "react"

import { FormDialog } from "../components/form-dialog"
import { LoadError } from "../components/load-error"
import { useCrudList } from "./use-crud-list"

export interface CrudFormProps<T> {
  /** The item to edit; none to add one */
  item?: T
  onSaved: (item: T) => void
  onCancel: () => void
}

interface CrudListProps<T> {
  texts: {
    /** The add button, e.g. "New country" */
    add: string
    /** Names the list for screen readers */
    list: string
    searchLabel: string
    searchPlaceholder: string
    /** No items yet */
    empty: string
    noMatch: (search: string) => string
  }
  icon: LucideIcon
  load: (signal: AbortSignal) => Promise<T[]>
  getKey: (item: T) => string
  compare?: (a: T, b: T) => number
  /** Whether an item matches what was typed in the search */
  matches: (item: T, search: string) => boolean
  /** One item, given the way to edit it and to drop it once deleted */
  renderRow: (
    item: T,
    actions: { edit: () => void; removed: () => void }
  ) => React.ReactNode
  /** The add and edit form, a FormCard */
  renderForm: (props: CrudFormProps<T>) => React.ReactNode
}

/**
 * A list an admin manages: search it, add an item, edit or delete one, in
 * a popup form, the list kept in step without loading it again
 */
export function CrudList<T>({
  texts,
  icon,
  load,
  getKey,
  compare,
  matches,
  renderRow,
  renderForm,
}: CrudListProps<T>) {
  const tFormErrors = useTranslations("Form.errors")
  const list = useCrudList(load, getKey, compare)
  const [search, setSearch] = React.useState("")
  // What the popup shows: a new item (null), one to edit, or nothing
  const [editing, setEditing] = React.useState<{ item?: T } | null>(null)
  const close = () => setEditing(null)
  const shown = (list.items ?? []).filter((item) => matches(item, search))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder={texts.searchPlaceholder}
          label={texts.searchLabel}
          className="sm:w-72"
        />
        <Button onClick={() => setEditing({})}>
          <PlusIcon data-icon="inline-start" />
          {texts.add}
        </Button>
      </div>
      {list.failed ? (
        <LoadError
          message={generalErrorMessage(list.error, tFormErrors)}
          onRetry={list.retry}
        />
      ) : (
        <DataList
          label={texts.list}
          loading={!list.items}
          items={shown}
          getKey={getKey}
          className="gap-3"
          empty={
            <EmptyState
              icon={icon}
              title={search.trim() ? texts.noMatch(search.trim()) : texts.empty}
            />
          }
          renderCard={(item) =>
            renderRow(item, {
              edit: () => setEditing({ item }),
              removed: () => list.removed(getKey(item)),
            })
          }
        />
      )}
      <FormDialog open={editing !== null} onClose={close}>
        {editing &&
          renderForm({
            item: editing.item,
            onSaved: (item) => {
              list.saved(item)
              close()
            },
            onCancel: close,
          })}
      </FormDialog>
    </div>
  )
}
