"use client"

import { cn } from "@/lib/utils"
import { VirtualList } from "@/registry/virtual-list/virtual-list"

const CLIENTS = ["Atelier", "Northwind", "Café Lumen", "Studio Vale", "Kite & Co", "Monolith", "Fieldnote", "Oslo Press"]
const euros = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })

// Ten thousand invoices, the same on the server and in the browser: a seeded sequence, never Math.random.
const INVOICES = Array.from({ length: 10_000 }, (_, index) => {
  const seed = (index * 2654435761) % 4294967296
  return {
    id: String(10_001 + index),
    client: CLIENTS[Math.floor(seed / 65_536) % CLIENTS.length]!,
    amount: 120 + (Math.floor(seed / 256) % 4880),
  }
})

// Find in page reaches every invoice on its docs page. The home page and the overview, with many demos, leave it off.
export function VirtualListDemo({ className, findable = false }: { className?: string; findable?: boolean }) {
  return (
    <VirtualList
      aria-label="Invoices"
      items={INVOICES}
      getKey={(invoice) => invoice.id}
      findable={findable ? (invoice) => [invoice.id, invoice.client] : undefined}
      className={cn("h-80 w-full max-w-md rounded-xl border border-(--glass-border)", className)}
    >
      {(invoice, _index, find) => (
        <div className="flex items-center gap-4 border-b border-(--glass-border) px-4 py-3 text-sm">
          <span className="text-muted-foreground tabular-nums">{find(invoice.id)}</span>
          <span className="min-w-0 flex-1 truncate">{find(invoice.client)}</span>
          <span className="tabular-nums">{euros.format(invoice.amount)}</span>
        </div>
      )}
    </VirtualList>
  )
}
