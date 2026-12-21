import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/registry/table/table"

const AMOUNT = "text-end whitespace-nowrap"

export function TableDemo() {
  return (
    <Table>
      <TableCaption>Three invoices.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Client</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className={AMOUNT}>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-medium whitespace-nowrap">INV-1042</TableCell>
          <TableCell>Atelier</TableCell>
          <TableCell className="text-muted-foreground">Open</TableCell>
          <TableCell className={AMOUNT}>€1,240</TableCell>
        </TableRow>
        <TableRow data-state="selected">
          <TableCell className="font-medium whitespace-nowrap">INV-1043</TableCell>
          <TableCell>Northwind</TableCell>
          <TableCell>Paid</TableCell>
          <TableCell className={AMOUNT}>€860</TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium whitespace-nowrap">INV-1044</TableCell>
          <TableCell>Lumen</TableCell>
          <TableCell className="text-destructive">Overdue</TableCell>
          <TableCell className={AMOUNT}>€2,180</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell className={AMOUNT}>€4,280</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}
