"use client"

import {
  Pagination as SdkPagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@ui-sdk/react/pagination"
import type { ComponentProps, ComponentType } from "react"
import { SlidingThumb } from "@/components/ily2a/toggle"
import { cn } from "@/lib/utils"

const STROKE = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const

export type PaginationSize = "sm" | "default" | "lg"

// Heights: 36, 44 and 56px, less the track's edge and padding.
const sizes: Record<PaginationSize, string> = {
  sm: "h-7.5 min-w-8 px-1.5 text-sm",
  default: "h-9.5 min-w-10 px-2 text-sm",
  lg: "h-12.5 min-w-13 px-3 text-base",
}

// The container width from which nine cells fit, by size. With more siblings or boundaries there can be more.
const room = {
  sm: { numbers: "hidden @xs:block", words: "@xs:hidden" },
  default: { numbers: "hidden @sm:block", words: "@sm:hidden" },
  lg: { numbers: "hidden @lg:block", words: "@lg:hidden" },
  more: { numbers: "hidden @2xl:block", words: "@2xl:hidden" },
}

const CELL = "inline-flex items-center justify-center leading-[1.4] font-medium whitespace-nowrap tabular-nums text-muted-foreground"
const PRESS = [
  "cursor-pointer rounded-md no-underline outline-none select-none focus-visible:outline-hidden focus-visible:forced-colors:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
  "transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
  "data-current:text-foreground [@media(any-hover:hover)_and_(any-pointer:fine)]:not-data-[disabled]:hover:text-foreground",
  "forced-colors:data-current:forced-color-adjust-none forced-colors:data-current:bg-[Highlight] forced-colors:data-current:text-[HighlightText]! forced-colors:data-current:outline-[HighlightText]",
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
].join(" ")
// The arrow leans the way it goes.
const ARROW = "size-5 transition-[translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none rtl:-scale-x-100"

type PaginationLinkComponent = ComponentType<ComponentProps<"a"> & { href: string }>

// An arrow at its end has no address, and Next's Link throws without one. Changing it for a plain link would drop the focus.
function RouterLink({ as: Link, href = "", ...props }: ComponentProps<"a"> & { as: PaginationLinkComponent }) {
  return <Link href={href} {...props} />
}

export type PaginationProps = Omit<ComponentProps<typeof SdkPagination>, "className" | "children" | "render" | "style"> & {
  /** Your router's link, like Next's Link, with getHref. It's given an href. */
  link?: PaginationLinkComponent
  /** 36, 44 or 56px tall. */
  size?: PaginationSize
  previousLabel?: string
  nextLabel?: string
  /** Takes the numbers' place when there's no room for them. */
  pageLabel?: (page: number, pageCount: number) => string
  className?: string
}

/** Pages of something, with a thumb that slides to the one you're on. */
export function Pagination({
  link,
  size = "default",
  previousLabel = "Previous page",
  nextLabel = "Next page",
  pageLabel = (page, pageCount) => `Page ${page} of ${pageCount}`,
  className,
  ...props
}: PaginationProps) {
  const cell = cn(CELL, sizes[size])
  const { siblings = 1, boundaries = 1, getHref } = props
  const render = link && getHref ? <RouterLink as={link} /> : undefined
  const { numbers, words } = room[siblings + boundaries > 2 ? "more" : size]
  return (
    <SdkPagination aria-label="Pagination" {...props} className={cn("@container flex w-full justify-center", className)}>
      <div
        className={cn(
          "relative isolate w-fit max-w-full overflow-x-auto rounded-lg border border-(--glass-border) bg-(--glass-bg) p-0.5 [scrollbar-width:none]",
          // Until the thumb is measured, like in the server's HTML, the current page wears its fill itself.
          "[&:has([data-slot=toggle-thumb]:not([data-visible]))_[aria-current=page]]:bg-(--switch-thumb)",
        )}
      >
        <SlidingThumb on="aria-current" value="page" />
        <PaginationList className="flex gap-0.5">
          {({ items, page, pageCount }) => (
            <>
              <PaginationItem>
                <PaginationPrevious aria-label={previousLabel} render={render} className={cn(cell, PRESS, "group/step")}>
                  {/* Hugeicons arrow-left-01 and -right-01. */}
                  <svg {...STROKE} className={cn(ARROW, "motion-safe:group-not-data-[disabled]/step:group-active/step:-translate-x-0.5 motion-safe:rtl:group-not-data-[disabled]/step:group-active/step:translate-x-0.5")}>
                    <path d="M15 6C15 6 9.00001 10.4189 9 12C8.99999 13.5812 15 18 15 18" />
                  </svg>
                </PaginationPrevious>
              </PaginationItem>
              {/* Both are there and one is hidden, so what's read is what's seen. */}
              <PaginationItem className={words}>
                <span aria-live="polite" className={cn(cell, "px-3 text-foreground")}>{pageLabel(page, pageCount)}</span>
              </PaginationItem>
              {items.map((item) => (
                <PaginationItem key={item} className={numbers}>
                  {typeof item === "number" ? (
                    <PaginationLink page={item} render={render} className={cn(cell, PRESS)} />
                  ) : (
                    <PaginationEllipsis className={cell}>
                      {/* Hugeicons more-horizontal. */}
                      <svg {...STROKE} className="size-5">
                        <path d="M6.00449 12.5V12M18.0045 12.5V12M12.0045 12.5V12M7.00449 12.5C7.00449 11.9477 6.55677 11.5 6.00449 11.5C5.4522 11.5 5.00449 11.9477 5.00449 12.5C5.00449 13.0523 5.4522 13.5 6.00449 13.5C6.55677 13.5 7.00449 13.0523 7.00449 12.5ZM19.0045 12.5C19.0045 11.9477 18.5568 11.5 18.0045 11.5C17.4522 11.5 17.0045 11.9477 17.0045 12.5C17.0045 13.0523 17.4522 13.5 18.0045 13.5C18.5568 13.5 19.0045 13.0523 19.0045 12.5ZM13.0045 12.5C13.0045 11.9477 12.5568 11.5 12.0045 11.5C11.4522 11.5 11.0045 11.9477 11.0045 12.5C11.0045 13.0523 11.4522 13.5 12.0045 13.5C12.5568 13.5 13.0045 13.0523 13.0045 12.5Z" />
                      </svg>
                    </PaginationEllipsis>
                  )}
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext aria-label={nextLabel} render={render} className={cn(cell, PRESS, "group/step")}>
                  <svg {...STROKE} className={cn(ARROW, "motion-safe:group-not-data-[disabled]/step:group-active/step:translate-x-0.5 motion-safe:rtl:group-not-data-[disabled]/step:group-active/step:-translate-x-0.5")}>
                    <path d="M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18" />
                  </svg>
                </PaginationNext>
              </PaginationItem>
            </>
          )}
        </PaginationList>
      </div>
    </SdkPagination>
  )
}
