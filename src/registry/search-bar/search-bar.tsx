"use client"

import { Input, InputClear, InputGroup } from "@ui-sdk/react/input"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

export type SearchBarSize = "sm" | "default" | "lg"

const BAR = [
  "group/search relative flex w-full min-w-0 items-center rounded-lg border border-(--glass-border) bg-(--glass-bg) text-foreground transition-colors duration-150",
  "[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:border-(--border-hover)",
].join(" ")

const bars: Record<SearchBarSize, string> = {
  sm: "h-9 gap-2.5 px-3 text-sm",
  default: "h-11 gap-3 px-3.5 text-base",
  lg: "h-14 gap-3.5 px-4.5 text-base",
}

const glasses: Record<SearchBarSize, string> = { sm: "size-4", default: "size-4.5", lg: "size-5" }

// As wide as the bar is tall, so there's plenty to press.
const clears: Record<SearchBarSize, string> = {
  sm: "w-9 [&_svg]:size-3.5",
  default: "w-11 [&_svg]:size-4",
  lg: "w-14 [&_svg]:size-4.5",
}

const STROKE = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const

/** Leans in when the bar is pointed at or typed in. */
function Glass({ size }: { size: SearchBarSize }) {
  return (
    <svg
      {...STROKE}
      className={cn(
        "shrink-0 text-muted-foreground transition-[rotate,scale,color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-colors",
        "[@media(any-hover:hover)_and_(any-pointer:fine)]:motion-safe:group-hover/search:scale-110 [@media(any-hover:hover)_and_(any-pointer:fine)]:motion-safe:group-hover/search:-rotate-12",
        "group-has-[input:focus]/search:text-primary motion-safe:group-has-[input:focus]/search:scale-110 motion-safe:group-has-[input:focus]/search:-rotate-12",
        glasses[size],
      )}
    >
      <path d="M17 17L21 21" />
      <path d="M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z" />
    </svg>
  )
}

export type SearchBarProps = Omit<ComponentProps<typeof Input>, "className" | "style" | "render" | "size"> & {
  /** Names the search for screen readers, and is its placeholder unless you write one. */
  label: string
  /** 36, 44 or 56px tall. The width is its container's. */
  size?: SearchBarSize
  /** Names the ✕ for screen readers. */
  clearLabel?: string
  className?: string
}

/** A search to type in. The ✕, or Escape, empties it and keeps the focus. */
export function SearchBar({ label, size = "default", clearLabel = "Clear search", placeholder = label, className, ...props }: SearchBarProps) {
  return (
    <InputGroup
      className={cn(
        BAR,
        "cursor-text has-[input:focus]:border-primary! has-[input:disabled]:pointer-events-none has-[input:disabled]:opacity-50",
        bars[size],
        "pr-0",
        className,
      )}
    >
      <Glass size={size} />
      <Input
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        {...props}
        aria-label={label}
        placeholder={placeholder}
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground placeholder:opacity-100",
          // Safari on a phone zooms the page into any field under 16px.
          size === "sm" && "pointer-coarse:text-base",
          "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
        )}
      />
      <InputClear
        aria-label={clearLabel}
        className={cn(
          "grid h-full shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground outline-none [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground focus-visible:outline-hidden focus-visible:forced-colors:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          "transition-[opacity,scale,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-95 starting:opacity-0 motion-safe:starting:scale-50",
          clears[size],
        )}
      >
        <svg {...STROKE} strokeWidth={2}>
          <path d="M19 5L5 19M5 5L19 19" />
        </svg>
      </InputClear>
    </InputGroup>
  )
}

export type SearchBarButtonProps = Omit<ComponentProps<"button">, "className"> & {
  /** 36, 44 or 56px tall. The width is its container's. */
  size?: SearchBarSize
  className?: string
  children?: ReactNode
}

/** A button that looks like the search, for one that opens somewhere else. Pass it to CommandMenuTrigger as render. */
export function SearchBarButton({ size = "default", type = "button", className, children, ...props }: SearchBarButtonProps) {
  return (
    <button
      type={type}
      {...props}
      className={cn(
        BAR,
        "cursor-pointer whitespace-nowrap text-muted-foreground select-none [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground",
        "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
        "[&>[data-slot=dialog-shortcut]]:ml-auto [&>[data-slot=dialog-shortcut]]:pl-3 [&>[data-slot=dialog-shortcut]]:opacity-100",
        bars[size],
        className,
      )}
    >
      <Glass size={size} />
      {children}
    </button>
  )
}
