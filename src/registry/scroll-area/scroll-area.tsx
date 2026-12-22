"use client"

import {
  ScrollArea as SdkScrollArea,
  ScrollAreaContent as SdkScrollAreaContent,
  ScrollAreaCorner as SdkScrollAreaCorner,
  ScrollAreaScrollbar as SdkScrollAreaScrollbar,
  ScrollAreaThumb as SdkScrollAreaThumb,
  ScrollAreaViewport as SdkScrollAreaViewport,
} from "@ui-sdk/react/scroll-area"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const EASE = "duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"

type Axes = "vertical" | "horizontal" | "both"

export interface ScrollAreaProps extends Omit<ComponentProps<typeof SdkScrollArea>, "className" | "children"> {
  /** Names the region, so it can be found and scrolled from the keyboard. */
  label: string
  /** vertical scrolls down. horizontal scrolls a row sideways. both does either. */
  axes?: Axes
  className?: string
  children: ReactNode
}

/** A region that scrolls, with a thumb in your theme. Give it a height, or a width when it scrolls sideways. */
export function ScrollArea({ label, axes = "vertical", type = "auto", className, children, ...props }: ScrollAreaProps) {
  const vertical = axes === "vertical" || axes === "both"
  const horizontal = axes === "horizontal" || axes === "both"
  return (
    <SdkScrollArea type={type} {...props} className={cn("relative min-h-0 min-w-0 overflow-hidden", className)}>
      <SdkScrollAreaViewport
        role="region"
        aria-label={label}
        className="size-full rounded-[inherit] outline-none focus-visible:outline-hidden focus-visible:forced-colors:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {/* A row is as wide as it needs: UI SDK sets a min-width inline that still wraps a long sentence. */}
        <SdkScrollAreaContent className={axes === "horizontal" ? "w-max min-w-full!" : undefined}>{children}</SdkScrollAreaContent>
      </SdkScrollAreaViewport>
      {vertical && <ScrollBar />}
      {horizontal && <ScrollBar orientation="horizontal" />}
      {axes === "both" && <SdkScrollAreaCorner />}
    </SdkScrollArea>
  )
}

function ScrollBar({ orientation = "vertical" }: { orientation?: "horizontal" | "vertical" }) {
  return (
    <SdkScrollAreaScrollbar
      orientation={orientation}
      className={cn(
        "flex touch-none p-0.5 opacity-0 transition-opacity data-[visible]:opacity-100",
        "data-[orientation=vertical]:w-2.5 data-[orientation=vertical]:flex-col",
        "data-[orientation=horizontal]:h-2.5",
        EASE,
      )}
    >
      <SdkScrollAreaThumb
        className={cn(
          "relative rounded-full bg-(--scrollbar) transition-colors data-[dragging]:bg-(--scrollbar-hover)",
          "[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:bg-(--scrollbar-hover)",
          EASE,
        )}
      />
    </SdkScrollAreaScrollbar>
  )
}
