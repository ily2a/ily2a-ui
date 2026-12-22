import type { Metadata } from "next"
import { VirtualListDemo } from "@/components/demos/virtual-list-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"

const DESCRIPTION = "A list of any length that renders only the rows in view. Rows can be any height, and Find in page can reach every one."

export const metadata: Metadata = { title: "Virtual list", description: DESCRIPTION }

export default function VirtualListPage() {
  return (
    <ItemPage
      name="virtual-list"
      title="Virtual list"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For thousands of rows in one place: a log, contacts, every invoice. It renders the rows in view and a few past each edge, measures each one as it shows, and keeps the scrollbar true to the whole list. This one has ten thousand rows, and fewer than twenty in the page, yet Find in page reaches them all: search for 15234. It's built on UI SDK's virtualizer, in its Scroll Area."
      preview={<VirtualListDemo findable />}
      previewCode={`<VirtualList
  aria-label="Invoices"
  items={invoices}
  getKey={(invoice) => invoice.id}
  findable={(invoice) => [invoice.id, invoice.client]}
  className="h-80 rounded-xl border"
>
  {(invoice, index, find) => (
    <div className="flex gap-4 border-b px-4 py-3 text-sm">
      <span className="text-muted-foreground">{find(invoice.id)}</span>
      <span className="flex-1">{find(invoice.client)}</span>
      <span>{invoice.amount}</span>
    </div>
  )}
</VirtualList>`}
      install="It lands in components/ily2a/virtual-list.tsx and installs UI SDK for you."
      usage={`"use client"

import { VirtualList } from "@/components/ily2a/virtual-list"

type Contact = { id: string; name: string; email: string }

export function Contacts({ contacts }: { contacts: Contact[] }) {
  return (
    <VirtualList aria-label="Contacts" items={contacts} getKey={(contact) => contact.id} className="h-96">
      {(contact) => (
        <div className="flex flex-col px-4 py-2.5">
          <span className="text-sm">{contact.name}</span>
          <span className="text-xs text-muted-foreground">{contact.email}</span>
        </div>
      )}
    </VirtualList>
  )
}`}
      usageLabel="components/contacts.tsx"
      propsLead="Give it a height with className. Rows are measured as they show, so they can be any height: estimate is only where each starts."
      props={[
        { name: "aria-label", type: "string", default: "–", description: "Names the list, like \"Contacts\"." },
        { name: "items", type: "T[]", default: "–", description: "Every item, however many." },
        { name: "children", type: "(item, index, find) => ReactNode", default: "–", description: "Renders one row. find(text) shows a piece of findable's text where Find can highlight it, and any other text as it is." },
        { name: "getKey", type: "(item, index) => string", default: "the index", description: "A key that stays with an item, like its id, so its height follows it when the list sorts or filters." },
        { name: "estimate", type: "number", default: "44", description: "A row's height in pixels before it's measured. A close guess keeps the scrollbar steady." },
        { name: "overscan", type: "number", default: "4", description: "How many rows to render past each edge, so a fast scroll doesn't show a gap." },
        { name: "onEnd", type: "() => void", default: "–", description: "Runs as the end comes into view, to load more. Once for each length of items." },
        { name: "findable", type: "(item, index) => string | string[]", default: "–", description: "The text worth finding in each row, like its id and its name. Find in page then reaches every row, rendered or not, and the list scrolls to each match." },
        { name: "empty", type: "ReactNode", default: '"Nothing here yet."', description: "Shown when items is empty." },
        { name: "className", type: "string", default: '"h-96"', description: "Its height, and a border if you want one." },
      ]}
      a11y={
        <>
          <li>It&apos;s a named region, and a tab stop when it scrolls, so the arrow keys, Page Up, Page Down, Home, and End scroll it.</li>
          <li>It&apos;s a list, and each row says where it sits in the whole of it, like &quot;12 of 10,000&quot;, though most aren&apos;t in the page.</li>
          <li>A row that holds focus, like a button in it, stays in the page wherever the list scrolls, so focus never drops.</li>
          <li>Find in page sees only the rows in the page, unless you give it findable: then it reaches every row, and the list scrolls to each match.</li>
        </>
      }
    >
      <Subsection
        title="Find in page"
        lead="Find in page sees only the rows a list renders. Give findable the text worth finding in each row, and show it through find: Find then counts every row, scrolls the list to each match, and highlights it in the row. The list keeps a hidden copy of that text for each row it doesn't render, so give it only what's worth finding, like a name rather than a date. The row it found has data-found, if you want to mark it."
      >
        <CodeBlock
          code={`<VirtualList
  aria-label="Contacts"
  items={contacts}
  getKey={(contact) => contact.id}
  findable={(contact) => [contact.name, contact.email]}
>
  {(contact, index, find) => (
    <div className="flex flex-col px-4 py-2.5">
      <span className="text-sm">{find(contact.name)}</span>
      <span className="text-xs text-muted-foreground">{find(contact.email)}</span>
    </div>
  )}
</VirtualList>`}
          lang="tsx"
          label="contacts.tsx"
        />
      </Subsection>
      <Subsection title="Load more at the end" lead="onEnd runs as the last rows come into view, once for each length of items, so it doesn't ask again before the list grows.">
        <CodeBlock
          code={`const [orders, setOrders] = useState<Order[]>(firstPage)

<VirtualList
  aria-label="Orders"
  items={orders}
  getKey={(order) => order.id}
  onEnd={async () => {
    const page = await nextPage(orders.length)
    setOrders((loaded) => [...loaded, ...page])
  }}
>
  {(order) => <OrderRow order={order} />}
</VirtualList>`}
          lang="tsx"
          label="orders.tsx"
        />
      </Subsection>
    </ItemPage>
  )
}
