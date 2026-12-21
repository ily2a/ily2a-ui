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
        // A button with an edge of its own (the border class) already draws that line, so there the separator steps aside and the
        // next button meets it as anywhere else. Between buttons without one, like primary ones, the separator is the line.
        "[&>[class~=border]+[data-slot=button-group-separator]]:hidden",
        "[&>*:not([data-slot=button-group-separator])]:relative [&>*:not([data-slot=button-group-separator])]:focus-visible:z-10 [&>*:not([data-slot=button-group-separator])]:hover:z-10",
        "data-[orientation=horizontal]:[&>*:not([data-slot=button-group-separator])+*:not([data-slot=button-group-separator])]:-ms-px",
        "data-[orientation=horizontal]:[&>*:not([data-slot=button-group-separator]):not(:first-child)]:rounded-s-none",
        "data-[orientation=horizontal]:[&>*:not([data-slot=button-group-separator]):not(:last-child)]:rounded-e-none",
        "data-[orientation=horizontal]:[&>[class~=border]+[data-slot=button-group-separator]+*]:-ms-px",
        "data-[orientation=vertical]:flex-col",
        "data-[orientation=vertical]:[&>*:not([data-slot=button-group-separator])+*:not([data-slot=button-group-separator])]:-mt-px",
        "data-[orientation=vertical]:[&>*:not([data-slot=button-group-separator]):not(:first-child)]:rounded-t-none",
        "data-[orientation=vertical]:[&>*:not([data-slot=button-group-separator]):not(:last-child)]:rounded-b-none",
        "data-[orientation=vertical]:[&>[class~=border]+[data-slot=button-group-separator]+*]:-mt-px",
        className,
      )}
    />
  )
}

/** Where one cluster of the group ends. It looks like any place two buttons meet. Hidden from assistive tech. */
export function ButtonGroupSeparator({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      data-slot="button-group-separator"
      {...props}
      className={cn(
        "w-px shrink-0 self-stretch bg-(--glass-border)",
        "group-data-[orientation=vertical]/buttons:h-px group-data-[orientation=vertical]/buttons:w-full",
        className,
      )}
    />
  )
}
