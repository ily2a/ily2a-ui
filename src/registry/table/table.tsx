import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

const ROW = [
  "border-b border-(--glass-border) transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] last:border-b-0 motion-reduce:transition-none",
  "data-[state=selected]:bg-primary/10",
  "[@media(any-hover:hover)_and_(any-pointer:fine)]:not-data-[state=selected]:hover:bg-(--glass-bg)",
].join(" ")

/** A plain table. The frame scrolls sideways when the columns do not fit. */
export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div data-slot="table-container" className="w-full overflow-x-auto rounded-xl border border-(--glass-border)">
      <table data-slot="table" {...props} className={cn("w-full border-collapse text-left text-sm leading-5 text-foreground tabular-nums", className)} />
    </div>
  )
}

export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return <thead data-slot="table-header" {...props} className={cn("bg-(--glass-bg)", className)} />
}

export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" {...props} className={cn(className)} />
}

/** A closing line, such as a total. */
export function TableFooter({ className, ...props }: ComponentProps<"tfoot">) {
  return <tfoot data-slot="table-footer" {...props} className={cn("bg-(--glass-bg) font-medium", className)} />
}

export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return <tr data-slot="table-row" {...props} className={cn(ROW, className)} />
}

export function TableHead({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      scope="col"
      data-slot="table-head"
      {...props}
      className={cn("px-4 py-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground", className)}
    />
  )
}

export function TableCell({ className, ...props }: ComponentProps<"td">) {
  return <td data-slot="table-cell" {...props} className={cn("px-4 py-3 align-middle", className)} />
}

/** Names the table. It sits under the rows. */
export function TableCaption({ className, ...props }: ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      {...props}
      className={cn("caption-bottom border-t border-(--glass-border) px-4 py-3 text-left text-sm font-normal text-muted-foreground", className)}
    />
  )
}
