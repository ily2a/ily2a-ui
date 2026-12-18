import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** Joins a few buttons into one control. Each one still does its own thing. */
export function ButtonGroup({
  orientation = "horizontal",
  className,
  ...props
}: ComponentProps<"div"> & {
  /** horizontal sits them in a row. vertical stacks them. */
  orientation?: "horizontal" | "vertical"
}) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      {...props}
      className={cn(
        "group/buttons flex w-fit items-stretch",
        // Each button keeps its stroke. The next one overlaps it by a pixel, so the shared edge is one line, and a hovered button paints that line.
        "[&>*:not([data-slot=button-group-separator])]:relative [&>*:not([data-slot=button-group-separator])]:focus-visible:z-10 [&>*:not([data-slot=button-group-separator])]:hover:z-10",
        "data-[orientation=horizontal]:[&>*:not([data-slot=button-group-separator])+*:not([data-slot=button-group-separator])]:-ml-px",
        "data-[orientation=horizontal]:[&>*:not([data-slot=button-group-separator]):not(:first-child)]:rounded-l-none",
        "data-[orientation=horizontal]:[&>*:not([data-slot=button-group-separator]):not(:last-child)]:rounded-r-none",
        "data-[orientation=horizontal]:[&>*:not([data-slot=button-group-separator]):has(+[data-slot=button-group-separator])]:border-r-0",
        "data-[orientation=vertical]:flex-col",
        "data-[orientation=vertical]:[&>*:not([data-slot=button-group-separator])+*:not([data-slot=button-group-separator])]:-mt-px",
        "data-[orientation=vertical]:[&>*:not([data-slot=button-group-separator]):not(:first-child)]:rounded-t-none",
        "data-[orientation=vertical]:[&>*:not([data-slot=button-group-separator]):not(:last-child)]:rounded-b-none",
        "data-[orientation=vertical]:[&>*:not([data-slot=button-group-separator]):has(+[data-slot=button-group-separator])]:border-b-0",
        className,
      )}
    />
  )
}

/** A hairline between two clusters in the group. Hidden from assistive tech. */
export function ButtonGroupSeparator({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      data-slot="button-group-separator"
      {...props}
      className={cn(
        "w-px self-stretch bg-(--glass-border)",
        "group-data-[orientation=vertical]/buttons:h-px group-data-[orientation=vertical]/buttons:w-full",
        className,
      )}
    />
  )
}
