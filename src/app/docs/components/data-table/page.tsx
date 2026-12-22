import type { Metadata } from "next"
import { DataTableDemo } from "@/components/demos/data-table-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "The Table with columns that sort, a search that narrows the rows, boxes to pick them, and pages."

export const metadata: Metadata = { title: "Data table", description: DESCRIPTION }

export default function DataTablePage() {
  return (
    <ItemPage
      name="data-table"
      title="Data table"
      description={DESCRIPTION}
      tags={["UI SDK", "Motion 15", "shadcn registry"]}
      lead="For invoices, orders, members: rows you come back to and look through. You describe the columns; it sorts, filters, picks, and pages the rows you pass, in the browser, which suits hundreds of them. For more, page them on the server with the Table and Pagination. For rows that only need showing, the Table is enough."
      preview={<DataTableDemo />}
      previewCode={`const columns: DataTableColumn<Invoice>[] = [
  { key: "id", header: "Invoice", sortable: true },
  { key: "client", header: "Client", sortable: true },
  { key: "status", header: "Status", cell: (row) => <Badge>{row.status}</Badge> },
  { key: "due", header: "Due", sortable: true, cell: (row) => day.format(row.due) },
  { key: "amount", header: "Amount", sortable: true, align: "end", cell: (row) => euros.format(row.amount) },
]

<DataTable
  aria-label="Invoices"
  columns={columns}
  rows={invoices}
  selectable
  filterLabel="Filter invoices"
  pageSize={5}
  actions={(picked) => <Button size="sm" variant="glass" disabled={!picked.length}>Send a reminder</Button>}
/>`}
      install="It lands in components/ily2a/data-table.tsx, and brings the Table, Checkbox, Search bar, and Pagination it's built from."
      usage={`"use client"

import { DataTable, type DataTableColumn } from "@/components/ily2a/data-table"

type Member = { id: string; name: string; role: string; joined: Date }

const columns: DataTableColumn<Member>[] = [
  { key: "name", header: "Name", sortable: true },
  { key: "role", header: "Role", sortable: true },
  { key: "joined", header: "Joined", sortable: true, cell: (row) => row.joined.toLocaleDateString() },
]

export function Members({ members }: { members: Member[] }) {
  return <DataTable aria-label="Members" columns={columns} rows={members} filterLabel="Find a member" pageSize={10} />
}`}
      usageLabel="components/members.tsx"
      propsLead="A column is { key, header, cell, value, sortable, align, className }. Without value, it reads row[key]: a number or a date sorts as one."
      props={[
        { name: "columns", type: "DataTableColumn[]", default: "–", description: "What each column shows, and whether its header sorts." },
        { name: "rows", type: "Row[]", default: "–", description: "Your data, in the order it comes." },
        { name: "getRowId", type: "(row) => string", default: "row.id", description: "A key for each row, kept through sorting and filtering." },
        { name: "aria-label", type: "string", default: "–", description: "Names the table. Or give a caption." },
        { name: "sort", type: "{ key, direction } | null", default: "–", description: "Pass it with onSortChange to control the sort. defaultSort starts it." },
        { name: "selectable", type: "boolean", default: "false", description: "A box on each row, and one in the header for every row shown." },
        { name: "selected", type: "string[]", default: "–", description: "The ids of the picked rows. Pass it with onSelectedChange to control them." },
        { name: "filterLabel", type: "string", default: "–", description: "Shows a search above the table, named by it. A row stays when any column has what's typed, accents aside." },
        { name: "filter", type: "(row, query) => boolean", default: "–", description: "Your own test for the search." },
        { name: "pageSize", type: "number", default: "–", description: "Rows on a page. Without it, every row shows." },
        { name: "actions", type: "(picked) => ReactNode", default: "–", description: "Beside the search, like a button for the picked rows." },
        { name: "empty", type: "ReactNode", default: '"Nothing matches."', description: "What the table shows when the search leaves no rows." },
        { name: "status", type: "({ selected, shown, total }) => string", default: '"2 of 8 selected"', description: "The line under the table. Write it in your language." },
      ]}
      a11y={
        <>
          <li>A real table. A sortable header is a button, and its column says which way it sorts with aria-sort.</li>
          <li>Each row&apos;s box is named after its row, like Select INV-1042, and the header&apos;s box picks every row shown, or says it&apos;s mixed.</li>
          <li>The line under the table is a status: screen readers hear how many rows are left, or picked, as it changes.</li>
          <li>Sorting, searching, and changing page leave focus where it was.</li>
        </>
      }
    />
  )
}
