// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import {
  DataList,
  EmptyState,
  type DataListColumn,
} from "@workspace/ui/components/data-list"

interface Person {
  id: string
  name: string
  title: string
}

const people: Person[] = [
  { id: "1", name: "Rana Haddad", title: "Registrar" },
  { id: "2", name: "Karim Nassar", title: "President" },
]
const columns: DataListColumn<Person>[] = [
  { id: "name", header: "Name", cell: (p) => p.name },
  { id: "title", header: "Title", cell: (p) => p.title },
]

describe("DataList", () => {
  afterEach(cleanup)

  it("draws cards by default, with the page's own card", () => {
    render(
      <DataList
        label="Staff"
        items={people}
        getKey={(p) => p.id}
        renderCard={(p) => <article>{p.name} card</article>}
      />
    )
    const list = screen.getByRole("list", { name: "Staff" })
    expect(within(list).getAllByRole("listitem")).toHaveLength(2)
    expect(screen.getByText("Rana Haddad card")).toBeTruthy()
    expect(screen.queryByRole("table")).toBeNull()
  })

  it("draws a plain card of the columns without its own card", () => {
    render(<DataList items={people} getKey={(p) => p.id} columns={columns} />)
    expect(screen.getAllByText("Name")).toHaveLength(2)
    expect(screen.getByText("President")).toBeTruthy()
  })

  it("draws a table of the columns when asked", () => {
    render(
      <DataList
        view="table"
        label="Staff"
        items={people}
        getKey={(p) => p.id}
        columns={columns}
      />
    )
    const table = screen.getByRole("table", { name: "Staff" })
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((th) => th.textContent)
    ).toEqual(["Name", "Title"])
    // A header row, then one row per item
    expect(within(table).getAllByRole("row")).toHaveLength(3)
    expect(
      within(table).getByRole("cell", { name: "Karim Nassar" })
    ).toBeTruthy()
  })

  it("shows the empty state when there are no items", () => {
    render(
      <DataList
        items={[]}
        getKey={(p: Person) => p.id}
        columns={columns}
        empty={<EmptyState title="No staff yet" description="Invite someone" />}
      />
    )
    expect(screen.getByText("No staff yet")).toBeTruthy()
    expect(screen.queryByRole("list")).toBeNull()
  })

  it("shows placeholders while loading, not the items", () => {
    const { container } = render(
      <DataList loading items={people} getKey={(p) => p.id} columns={columns} />
    )
    expect(container.querySelector("[aria-busy=true]")).toBeTruthy()
    expect(screen.queryByText("Rana Haddad")).toBeNull()
  })
})
