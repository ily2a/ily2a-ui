"use client"

import { Badge } from "@/registry/badge/badge"
import { Button } from "@/registry/button/button"
import { DataTable, type DataTableColumn } from "@/registry/data-table/data-table"

type Invoice = { id: string; client: string; status: "Open" | "Paid" | "Overdue"; due: Date; amount: number }

const INVOICES: Invoice[] = [
  { id: "INV-1042", client: "Atelier", status: "Open", due: new Date("2027-01-12"), amount: 1240 },
  { id: "INV-1043", client: "Northwind", status: "Paid", due: new Date("2026-12-02"), amount: 860 },
  { id: "INV-1044", client: "Café Lumen", status: "Overdue", due: new Date("2026-11-28"), amount: 2180 },
  { id: "INV-1045", client: "Studio Kōyō", status: "Open", due: new Date("2027-01-20"), amount: 540 },
  { id: "INV-1046", client: "Basalt", status: "Paid", due: new Date("2026-12-09"), amount: 3120 },
  { id: "INV-1047", client: "Marrow & Co", status: "Open", due: new Date("2027-01-04"), amount: 1975 },
  { id: "INV-1048", client: "Atelier", status: "Paid", due: new Date("2026-12-15"), amount: 420 },
  { id: "INV-1049", client: "Ondine", status: "Overdue", due: new Date("2026-12-01"), amount: 760 },
]

const euros = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
// A fixed locale and time zone, so the server and the browser write the same day.
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })

const COLUMNS: DataTableColumn<Invoice>[] = [
  { key: "id", header: "Invoice", sortable: true, className: "font-medium whitespace-nowrap" },
  { key: "client", header: "Client", sortable: true },
  {
    key: "status",
    header: "Status",
    sortable: true,
    cell: (row) => <Badge variant={row.status === "Overdue" ? "destructive" : row.status === "Open" ? "outline" : "glass"}>{row.status}</Badge>,
  },
  { key: "due", header: "Due", sortable: true, cell: (row) => day.format(row.due), className: "whitespace-nowrap" },
  { key: "amount", header: "Amount", sortable: true, align: "end", cell: (row) => euros.format(row.amount), className: "whitespace-nowrap tabular-nums" },
]

export function DataTableDemo() {
  return (
    <DataTable
      aria-label="Invoices"
      columns={COLUMNS}
      rows={INVOICES}
      selectable
      filterLabel="Filter invoices"
      pageSize={5}
      actions={(picked) => (
        <Button size="sm" variant="glass" disabled={picked.length === 0} focusableWhenDisabled>
          {picked.length > 1 ? `Send ${picked.length} reminders` : "Send a reminder"}
        </Button>
      )}
    />
  )
}
