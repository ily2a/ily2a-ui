"use client"

import { useState, type ReactNode } from "react"
import { Checkbox } from "@/components/ily2a/checkbox"
import { Pagination } from "@/components/ily2a/pagination"
import { SearchBar } from "@/components/ily2a/search-bar"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ily2a/table"
import { cn } from "@/lib/utils"

export type DataTableValue = string | number | boolean | Date | null | undefined

export interface DataTableColumn<Row> {
  /** Names the column. Without value, it reads row[key]. */
  key: string
  header: ReactNode
  /** What the cell shows. Without it, the value as text. */
  cell?: (row: Row) => ReactNode
  /** What sorting and the filter read, when it isn't row[key]: a number or a date sorts as one. */
  value?: (row: Row) => DataTableValue
  /** Its header sorts the rows: up, down, then back as they came. */
  sortable?: boolean
  /** end lines numbers up on their last digit. */
  align?: "start" | "end"
  /** On its header and cells, like a width. */
  className?: string
}

export interface DataTableSort {
  key: string
  direction: "ascending" | "descending"
}

export interface DataTableStatus {
  selected: number
  shown: number
  total: number
}

export interface DataTableProps<Row> {
  columns: DataTableColumn<Row>[]
  rows: Row[]
  /** A key for each row, kept through sorting and filtering. Without it, row.id. */
  getRowId?: (row: Row) => string
  /** Names the table. Or give a caption. */
  "aria-label"?: string
  /** A line under the rows that names the table. */
  caption?: ReactNode
  sort?: DataTableSort | null
  defaultSort?: DataTableSort | null
  onSortChange?: (sort: DataTableSort | null) => void
  /** A box on each row, and one in the header for every row shown. */
  selectable?: boolean
  /** The ids of the picked rows. Pass it to control them. */
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (selected: string[]) => void
  /** Shows a search above the table, named by this: rows stay when any column's text has what's typed. */
  filterLabel?: string
  /** Your own test for the filter. */
  filter?: (row: Row, query: string) => boolean
  /** Rows on a page. Without it, every row shows. */
  pageSize?: number
  /** Beside the search, like a button that acts on the picked rows. */
  actions?: (selected: Row[]) => ReactNode
  /** What a row shows when the filter leaves none. */
  empty?: ReactNode
  /** Names a row's box. Without it, "Select" and the first column's text. */
  selectLabel?: (row: Row) => string
  selectAllLabel?: string
  /** The line under the table, read out as it changes. */
  status?: (status: DataTableStatus) => string
  className?: string
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" })

function read<Row>(column: DataTableColumn<Row>, row: Row): DataTableValue {
  return column.value ? column.value(row) : ((row as Record<string, unknown>)[column.key] as DataTableValue)
}

const isEmpty = (value: DataTableValue) => value == null || value === ""

function compare(a: DataTableValue, b: DataTableValue) {
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  if (typeof a === "number" && typeof b === "number") return a - b
  return collator.compare(String(a), String(b))
}

// Accents and case don't count: "cafe" finds Café.
const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

function textOf(value: DataTableValue) {
  if (value == null) return ""
  return value instanceof Date ? value.toLocaleDateString() : String(value)
}

function useControllable<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [own, setOwn] = useState(initial)
  const current = value === undefined ? own : value
  const set = (next: T) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }
  return [current, set] as const
}

const STROKE = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const

// Hugeicons arrow-up-01 over arrow-down-01: the one it sorts by lights up.
function SortArrows({ direction }: { direction?: DataTableSort["direction"] }) {
  const part = "transition-opacity duration-200 motion-reduce:transition-none"
  return (
    <svg {...STROKE} className="-me-1 size-4 shrink-0">
      <path d="M8 9.5C8 9.5 10.946 6 12 6C13.054 6 16 9.5 16 9.5" className={cn(part, direction === "ascending" ? "opacity-100" : "opacity-40")} />
      <path d="M16 14.5C16 14.5 13.054 18 12 18C10.946 18 8 14.5 8 14.5" className={cn(part, direction === "descending" ? "opacity-100" : "opacity-40")} />
    </svg>
  )
}

const nextSort = (sort: DataTableSort | null, key: string): DataTableSort | null => {
  if (sort?.key !== key) return { key, direction: "ascending" }
  return sort.direction === "ascending" ? { key, direction: "descending" } : null
}

const defaultStatus = ({ selected, shown, total }: DataTableStatus) =>
  selected > 0 ? `${selected} of ${total} selected` : shown < total ? `${shown} of ${total} shown` : ""

/** The Table, with columns that sort, a search that narrows the rows, boxes to pick them, and pages. */
export function DataTable<Row>({
  columns,
  rows,
  getRowId = (row) => String((row as { id?: unknown }).id),
  "aria-label": ariaLabel,
  caption,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  selectable = false,
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  filterLabel,
  filter,
  pageSize,
  actions,
  empty = "Nothing matches.",
  selectLabel,
  selectAllLabel = "Select every row shown",
  status = defaultStatus,
  className,
}: DataTableProps<Row>) {
  const [sort, setSort] = useControllable(sortProp, defaultSort, onSortChange)
  const [selected, setSelected] = useControllable(selectedProp, defaultSelected, onSelectedChange)
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)

  const needle = fold(query.trim())
  const matches = (row: Row) =>
    filter ? filter(row, query) : columns.some((column) => fold(textOf(read(column, row))).includes(needle))
  const filtered = needle ? rows.filter(matches) : rows

  const sortColumn = sort && columns.find((column) => column.key === sort.key)
  const sorted = sortColumn
    ? filtered
        .map((row, index) => ({ row, index }))
        .sort((a, b) => {
          const x = read(sortColumn, a.row)
          const y = read(sortColumn, b.row)
          // Empty cells go last whichever way it sorts, and equal ones keep their order.
          if (isEmpty(x) || isEmpty(y)) return Number(isEmpty(x)) - Number(isEmpty(y)) || a.index - b.index
          return compare(x, y) * (sort.direction === "descending" ? -1 : 1) || a.index - b.index
        })
        .map(({ row }) => row)
    : filtered

  const pageCount = pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1
  const current = Math.min(page, pageCount)
  const shown = pageSize ? sorted.slice((current - 1) * pageSize, current * pageSize) : sorted

  const picked = new Set(selected)
  const shownIds = shown.map(getRowId)
  const pickedShown = shownIds.filter((id) => picked.has(id)).length
  const all = shownIds.length > 0 && pickedShown === shownIds.length ? true : pickedShown > 0 ? "indeterminate" : false
  const pickedRows = rows.filter((row) => picked.has(getRowId(row)))

  const label = (row: Row) => selectLabel?.(row) ?? `Select ${textOf(read(columns[0]!, row))}`
  const line = status({ selected: picked.size, shown: sorted.length, total: rows.length })
  const span = columns.length + (selectable ? 1 : 0)

  return (
    <div data-slot="data-table" className={cn("flex w-full min-w-0 flex-col gap-3", className)}>
      {(filterLabel || actions) && (
        <div className="flex flex-wrap items-center gap-3">
          {filterLabel && (
            <SearchBar
              label={filterLabel}
              value={query}
              onValueChange={(next) => {
                setQuery(next)
                setPage(1)
              }}
              className="max-w-72 flex-1"
            />
          )}
          {actions && <div className="ms-auto flex items-center gap-2">{actions(pickedRows)}</div>}
        </div>
      )}
      <Table aria-label={ariaLabel}>
        {caption && <TableCaption>{caption}</TableCaption>}
        <TableHeader>
          <TableRow>
            {selectable && (
              <TableHead className="w-px pe-0">
                <Checkbox
                  aria-label={selectAllLabel}
                  checked={all}
                  disabled={shownIds.length === 0}
                  onCheckedChange={(next) => {
                    const keep = selected.filter((id) => !shownIds.includes(id))
                    setSelected(next === true ? [...keep, ...shownIds] : keep)
                  }}
                />
              </TableHead>
            )}
            {columns.map((column) => {
              const direction = sort?.key === column.key ? sort.direction : undefined
              return (
                <TableHead
                  key={column.key}
                  aria-sort={direction}
                  className={cn(column.align === "end" && "text-end", direction && "text-foreground", column.className)}
                >
                  {column.sortable ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSort(nextSort(sort, column.key))
                        setPage(1)
                      }}
                      className={cn(
                        "-mx-2 -my-1 inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 font-medium outline-none select-none",
                        "transition-colors duration-150 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground motion-reduce:transition-none",
                        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                        column.align === "end" && "flex-row-reverse",
                      )}
                    >
                      {column.header}
                      <SortArrows direction={direction} />
                    </button>
                  ) : (
                    column.header
                  )}
                </TableHead>
              )
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.length === 0 ? (
            <TableRow>
              <TableCell colSpan={span} className="py-8 text-center text-muted-foreground">{empty}</TableCell>
            </TableRow>
          ) : (
            shown.map((row) => {
              const id = getRowId(row)
              const on = picked.has(id)
              return (
                <TableRow key={id} data-state={on ? "selected" : undefined}>
                  {selectable && (
                    <TableCell className="w-px pe-0">
                      <Checkbox
                        aria-label={label(row)}
                        checked={on}
                        onCheckedChange={(next) => setSelected(next === true ? [...selected, id] : selected.filter((each) => each !== id))}
                      />
                    </TableCell>
                  )}
                  {columns.map((column) => (
                    <TableCell key={column.key} className={cn(column.align === "end" && "text-end", column.className)}>
                      {column.cell ? column.cell(row) : textOf(read(column, row))}
                    </TableCell>
                  ))}
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>
      <div className="flex flex-wrap items-center gap-3">
        {/* In the page from the start, so screen readers hear each change. */}
        <p role="status" className="text-sm leading-normal text-muted-foreground">{line}</p>
        {pageCount > 1 && <Pagination page={current} onPageChange={setPage} pageCount={pageCount} className="ms-auto w-auto flex-1 justify-end" />}
      </div>
    </div>
  )
}
