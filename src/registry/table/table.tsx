"use client"

import { createContext, useContext, useEffect, useId, useRef, useState, type ComponentProps } from "react"
import { cn } from "@/lib/utils"

const ROW = [
  "border-b border-(--glass-border) transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] last:border-b-0 motion-reduce:transition-none",
  "data-[state=selected]:bg-primary/10",
  "[@media(any-hover:hover)_and_(any-pointer:fine)]:not-data-[state=selected]:hover:bg-(--glass-bg)",
].join(" ")

const CaptionId = createContext<string | undefined>(undefined)

/** A plain table. The frame scrolls sideways when the columns do not fit, and the keyboard can scroll it too. */
export function Table({ className, ...props }: ComponentProps<"table">) {
  const captionId = useId()
  const frame = useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = useState(false)
  const [caption, setCaption] = useState<string>()
  useEffect(() => {
    const box = frame.current
    const table = box?.querySelector("table")
    if (!box || !table) return
    const measure = () => {
      setScrolls(box.scrollWidth > box.clientWidth)
      setCaption(table.caption?.id)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    observer.observe(table)
    return () => observer.disconnect()
  }, [])

  const { "aria-label": label, "aria-labelledby": labelledBy } = props
  const name = label ? { "aria-label": label } : { "aria-labelledby": labelledBy ?? caption }
  // A tab stop only while there's something to scroll to: Safari can't reach the frame from the keyboard by itself.
  const reachable = scrolls && { role: "region", tabIndex: 0, ...name }

  return (
    <CaptionId.Provider value={captionId}>
      <div
        ref={frame}
        data-slot="table-container"
        {...reachable}
        className="w-full overflow-x-auto rounded-xl border border-(--glass-border) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <table data-slot="table" {...props} className={cn("w-full border-collapse text-start text-sm leading-5 text-foreground tabular-nums", className)} />
      </div>
    </CaptionId.Provider>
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
      className={cn("px-4 py-3 text-start align-middle font-medium whitespace-nowrap text-muted-foreground", className)}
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
      id={useContext(CaptionId)}
      data-slot="table-caption"
      {...props}
      className={cn("caption-bottom border-t border-(--glass-border) px-4 py-3 text-start text-sm font-normal text-muted-foreground", className)}
    />
  )
}
