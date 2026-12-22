"use client"

import {
  Tabs as SdkTabs,
  TabsIndicator,
  TabsList as SdkTabsList,
  TabsPanel as SdkTabsPanel,
  TabsTab as SdkTabsTab,
} from "@ui-sdk/react/tabs"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

type Styled<P> = Omit<P, "className"> & { className?: string }

const EASE = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"

export type TabsProps = Styled<ComponentProps<typeof SdkTabs>>

export function Tabs({ className, ...props }: TabsProps) {
  return (
    <SdkTabs
      {...props}
      className={cn("flex min-w-0 flex-col items-start gap-3 data-[orientation=vertical]:flex-row data-[orientation=vertical]:gap-6", className)}
    />
  )
}

export type TabsListProps = Styled<Omit<ComponentProps<typeof SdkTabsList>, "children">> & { children?: ReactNode }

/** The track. Name it with aria-label. */
export function TabsList({ className, children, ...props }: TabsListProps) {
  return (
    <SdkTabsList
      {...props}
      className={cn(
        "relative isolate flex w-fit max-w-full shrink-0 overflow-x-auto rounded-lg border border-(--glass-border) bg-(--glass-bg) p-0.5 [scrollbar-width:none]",
        "data-[orientation=vertical]:flex-col",
        // The thumb is measured in the browser. Until then, like in the server's HTML, the picked tab wears its fill itself.
        "[&:not(:has([data-slot=tabs-indicator][data-visible]))_[data-slot=tabs-tab][data-selected]]:bg-(--switch-thumb)",
        className,
      )}
    >
      <TabsIndicator
        className={cn(
          "absolute top-(--active-tab-top) left-(--active-tab-left) -z-10 h-(--active-tab-height) w-(--active-tab-width) rounded-md bg-(--switch-thumb) shadow-[0_1px_2px_var(--shadow-deep)]",
          "not-data-visible:hidden transition-[top,left,width,height] data-[activation-direction=none]:transition-none",
          EASE,
        )}
      />
      {children}
    </SdkTabsList>
  )
}

export type TabsTabProps = Styled<ComponentProps<typeof SdkTabsTab>>

export function TabsTab({ className, ...props }: TabsTabProps) {
  return (
    <SdkTabsTab
      {...props}
      className={cn(
        "inline-flex min-w-16 shrink-0 items-center justify-center gap-2 rounded-md px-3 py-1.5 text-sm leading-[1.4] font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors",
        "data-[selected]:text-foreground [@media(any-hover:hover)_and_(any-pointer:fine)]:not-data-[disabled]:hover:text-foreground",
        "forced-colors:data-[selected]:forced-color-adjust-none forced-colors:data-[selected]:bg-[Highlight] forced-colors:data-[selected]:text-[HighlightText]! forced-colors:data-[selected]:outline-[HighlightText]",
        "focus-visible:outline-hidden focus-visible:forced-colors:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        EASE,
        className,
      )}
    />
  )
}

export type TabsPanelProps = Styled<ComponentProps<typeof SdkTabsPanel>>

export function TabsPanel({ className, ...props }: TabsPanelProps) {
  return (
    <SdkTabsPanel
      {...props}
      className={cn(
        "w-full min-w-0 rounded-lg outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        // Only the way in fades: the old panel leaves at once, so the two never stack.
        "transition-opacity data-starting-style:opacity-0",
        EASE,
        className,
      )}
    />
  )
}
