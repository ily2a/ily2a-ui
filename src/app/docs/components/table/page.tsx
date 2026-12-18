import type { Metadata } from "next"
import { TableDemo } from "@/components/demos/table-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "Lines things up in columns: a header, the rows, and a total when there is one."

export const metadata: Metadata = { title: "Table", description: DESCRIPTION }

export default function TablePage() {
  return (
    <ItemPage
      name="table"
      title="Table"
      description={DESCRIPTION}
      tags={["shadcn registry"]}
      lead="For invoices, files, people: anything that lines up. It scrolls sideways when the columns do not fit. Sorting, filtering and paging stay with the data you pass in. For a list with nothing in it, use the Empty."
      preview={<TableDemo />}
      previewCode={`<Table>
  <TableCaption>Three invoices.</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead>Invoice</TableHead>
      <TableHead>Client</TableHead>
      <TableHead>Status</TableHead>
      <TableHead className="text-right">Amount</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell className="font-medium">INV-1042</TableCell>
      <TableCell>Atelier</TableCell>
      <TableCell>Paid</TableCell>
      <TableCell className="text-right">€1,240</TableCell>
    </TableRow>
    <TableRow data-state="selected">
      <TableCell className="font-medium">INV-1044</TableCell>
      <TableCell>Lumen</TableCell>
      <TableCell className="text-destructive">Overdue</TableCell>
      <TableCell className="text-right">€2,180</TableCell>
    </TableRow>
  </TableBody>
  <TableFooter>
    <TableRow>
      <TableCell colSpan={3}>Total</TableCell>
      <TableCell className="text-right">€4,280</TableCell>
    </TableRow>
  </TableFooter>
</Table>`}
      install="It lands in components/ily2a/table.tsx. No package to install."
      usage={`import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ily2a/table"

export function Invoices({ rows, total }: { rows: Invoice[]; total: string }) {
  return (
    <Table>
      <TableCaption>Open invoices.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Client</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell className="font-medium">{row.id}</TableCell>
            <TableCell>{row.client}</TableCell>
            <TableCell className="text-right">{row.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell className="text-right">{total}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}`}
      usageLabel="components/invoices.tsx"
      propsLead="The caption names the table. data-state goes on a row."
      props={[
        { name: "data-state", type: '"selected"', default: "–", description: "On a TableRow. Marks that row with a tint." },
        { name: "scope", type: '"col" | "row"', default: '"col"', description: "On a TableHead. Use row when the cell names its row." },
        { name: "colSpan", type: "number", default: "–", description: "On a TableCell. The total uses it to cover the other columns." },
        { name: "className", type: "string", default: "–", description: "On any part. text-right lines up a column of amounts." },
      ]}
      a11y={
        <>
          <li>A real table. The caption is its name, and each column header has scope=&quot;col&quot;.</li>
          <li>A marked row is data-state=&quot;selected&quot;. It does not move focus. If a row does something, put a button or a link in it.</li>
          <li>The hover tint only happens with a mouse or trackpad.</li>
        </>
      }
    />
  )
}
