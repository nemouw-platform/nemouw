import * as React from "react"
import { cn } from "cn"

import { Card, CardContent } from "@workspace/ui/components/card"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"

/** One column: its heading, and what each item shows in it */
export interface DataListColumn<T> {
  id: string
  header: React.ReactNode
  cell: (item: T) => React.ReactNode
  /** Classes for this column's cells, e.g. "text-end" or "w-40" */
  className?: string
}

interface DataListBaseProps<T> {
  items: readonly T[]
  getKey: (item: T) => string
  /** Shown instead of the list while there are no items, e.g. an EmptyState */
  empty?: React.ReactNode
  /** Placeholders in place of the items while they load */
  loading?: boolean
  /** Names the list or table for screen readers */
  label?: string
  /** Classes for the list of cards (its gap) or the table */
  className?: string
}

/**
 * How the items are drawn. Cards (the default) use `renderCard`, or else a
 * plain card of the columns; a table needs the columns.
 */
type DataListViewProps<T> =
  | {
      view?: "cards"
      renderCard: (item: T) => React.ReactNode
      columns?: readonly DataListColumn<T>[]
    }
  | {
      view?: "cards"
      renderCard?: undefined
      columns: readonly DataListColumn<T>[]
    }
  | {
      view: "table"
      columns: readonly DataListColumn<T>[]
      renderCard?: (item: T) => React.ReactNode
    }

export type DataListProps<T> = DataListBaseProps<T> & DataListViewProps<T>

/** Placeholders shown while loading */
const LOADING_ROWS = 3

/**
 * A list of records, as cards or as a table, with its empty and loading
 * states: the one way the dashboards (specialist, syndicate, admin) show
 * their lists.
 */
function DataList<T>(props: DataListProps<T>) {
  const { items, getKey, empty, loading, label, className } = props

  if (loading) return <DataListLoading view={props.view} />
  if (items.length === 0) return <>{empty}</>

  if (props.view === "table") {
    const { columns } = props
    return (
      <Table
        aria-label={label}
        data-slot="data-list"
        className={cn("rounded-xl bg-card", className)}
      >
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.id} className={column.className}>
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={getKey(item)}>
              {columns.map((column) => (
                <TableCell key={column.id} className={column.className}>
                  {column.cell(item)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )
  }

  const { renderCard, columns } = props
  return (
    <ul
      aria-label={label}
      data-slot="data-list"
      className={cn("flex flex-col gap-4", className)}
    >
      {items.map((item) => (
        <li key={getKey(item)}>
          {renderCard ? (
            renderCard(item)
          ) : (
            <ColumnsCard item={item} columns={columns ?? []} />
          )}
        </li>
      ))}
    </ul>
  )
}

/** The plain card for an item without its own: each column as a fact */
function ColumnsCard<T>({
  item,
  columns,
}: {
  item: T
  columns: readonly DataListColumn<T>[]
}) {
  return (
    <FactsCard
      facts={columns.map((column) => ({
        id: column.id,
        label: column.header,
        value: column.cell(item),
      }))}
    />
  )
}

/** A card of short facts, each a label over its value, in two columns */
function FactsCard({
  facts,
}: {
  facts: readonly {
    id: string
    label: React.ReactNode
    value: React.ReactNode
  }[]
}) {
  return (
    <Card>
      <CardContent>
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {facts.map((fact) => (
            <div key={fact.id} className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">{fact.label}</dt>
              <dd className="text-sm">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}

function DataListLoading({ view }: { view?: "cards" | "table" }) {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      {Array.from({ length: LOADING_ROWS }, (_, index) => (
        <Skeleton
          key={index}
          className={cn(
            "w-full",
            view === "table" ? "h-10 rounded-md" : "h-28 rounded-xl"
          )}
        />
      ))}
    </div>
  )
}

/**
 * "Nothing here yet": an icon, what is missing and why, and maybe the
 * action that adds the first one. For a DataList's `empty`, and any other
 * empty screen.
 */
function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  title: React.ReactNode
  description?: React.ReactNode
  /** e.g. the button that adds the first item */
  action?: React.ReactNode
  className?: string
}) {
  return (
    <Card data-slot="empty-state" className={className}>
      <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
        {Icon && <Icon aria-hidden className="size-8 text-muted-foreground" />}
        <div className="flex flex-col gap-1">
          <p className="font-medium">{title}</p>
          {description && (
            <p className="max-w-sm text-sm text-pretty text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action}
      </CardContent>
    </Card>
  )
}

export { DataList, EmptyState, FactsCard }
