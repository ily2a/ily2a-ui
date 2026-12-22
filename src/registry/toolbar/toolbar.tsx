"use client"

import {
  Toolbar as SdkToolbar,
  ToolbarButton as SdkToolbarButton,
  ToolbarGroup as SdkToolbarGroup,
  ToolbarLink as SdkToolbarLink,
  ToolbarSeparator as SdkToolbarSeparator,
} from "@ui-sdk/react/toolbar"
import { createContext, useContext, type ComponentProps, type ReactNode } from "react"
import { ToggleGroup, type ToggleGroupProps, type ToggleSize } from "@/components/ily2a/toggle"
import { cn } from "@/lib/utils"

type Styled<P> = Omit<P, "className" | "children"> & { className?: string; children?: ReactNode }

export type ToolbarSize = ToggleSize

// The bar is 36, 44 or 56px tall: a button is that, less the bar's edge and padding, as in a Toggle group.
const sizes: Record<ToolbarSize, string> = {
  sm: "h-7.5 min-w-8 px-2 text-sm",
  default: "h-9.5 min-w-10 px-2.5 text-sm",
  lg: "h-12.5 min-w-13 px-3.5 text-base",
}

const Size = createContext<ToolbarSize>("default")

const BUTTON = [
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md leading-[1.4] font-medium whitespace-nowrap text-muted-foreground no-underline outline-none select-none",
  "transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
  "[@media(any-hover:hover)_and_(any-pointer:fine)]:not-data-[disabled]:hover:text-foreground data-[open]:text-foreground",
  "focus-visible:outline-hidden focus-visible:forced-colors:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
  // The icon dips under the press and springs back past its size, as on a Toggle.
  "[&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:transition-[scale] [&_svg]:duration-300 [&_svg]:ease-[cubic-bezier(0.34,1.8,0.64,1)] motion-reduce:[&_svg]:transition-none",
  "motion-safe:not-data-[disabled]:active:[&_svg]:scale-95 motion-safe:not-data-[disabled]:active:[&_svg]:duration-100",
].join(" ")

export type ToolbarProps = Styled<ComponentProps<typeof SdkToolbar>> & {
  /** 36, 44 or 56px tall. Its buttons and toggle groups follow. */
  size?: ToolbarSize
  /** Names the toolbar, like "Formatting". */
  "aria-label": string
}

/** Buttons, links, toggles and menus with one tab stop: the arrow keys move between them. */
export function Toolbar({ size = "default", className, ...props }: ToolbarProps) {
  return (
    <Size value={size}>
      <SdkToolbar
        {...props}
        className={cn(
          "flex w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-lg border border-(--glass-border) bg-(--glass-bg) p-0.5 [scrollbar-width:none]",
          "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
          className,
        )}
      />
    </Size>
  )
}

/** A button of the toolbar. To open a menu from it, pass the menu's trigger as render. With only an icon, name it with aria-label. */
export function ToolbarButton({ className, ...props }: Styled<ComponentProps<typeof SdkToolbarButton>>) {
  return <SdkToolbarButton {...props} className={cn(BUTTON, sizes[useContext(Size)], className)} />
}

/** A link that sits in the toolbar like a button. */
export function ToolbarLink({ className, ...props }: Styled<ComponentProps<typeof SdkToolbarLink>>) {
  return <SdkToolbarLink {...props} className={cn(BUTTON, sizes[useContext(Size)], className)} />
}

/** Names a set of controls, like "History". disabled turns them all off. */
export function ToolbarGroup({ className, ...props }: Styled<ComponentProps<typeof SdkToolbarGroup>>) {
  return <SdkToolbarGroup {...props} className={cn("flex items-center gap-0.5 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch", className)} />
}

/** A line between two sets. */
export function ToolbarSeparator({ className, ...props }: Styled<ComponentProps<typeof SdkToolbarSeparator>>) {
  return (
    <SdkToolbarSeparator
      {...props}
      className={cn(
        "shrink-0 bg-(--glass-border)",
        // Its orientation is the line's: across the bar.
        "data-[orientation=vertical]:mx-1 data-[orientation=vertical]:my-1.5 data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        "data-[orientation=horizontal]:mx-1.5 data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px",
        className,
      )}
    />
  )
}

/** The Toggle group, at the toolbar's size, without a track of its own. Its toggles join the toolbar's arrow keys. Name it with aria-label. */
export function ToolbarToggleGroup({ className, ...props }: Omit<ToggleGroupProps, "size">) {
  return <ToggleGroup {...props} size={useContext(Size)} className={cn("rounded-md border-0 bg-transparent p-0", className)} />
}
