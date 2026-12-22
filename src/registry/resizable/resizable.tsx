"use client"

import {
  Resizable as SdkResizable,
  ResizableHandle as SdkResizableHandle,
  ResizablePanel as SdkResizablePanel,
} from "@ui-sdk/react/resizable"
import { useRef, type ComponentProps, type ReactNode } from "react"
import { cn } from "@/lib/utils"

type Styled<P> = Omit<P, "className" | "children"> & { className?: string; children?: ReactNode }

// Moves you make in one go, a key or a double-click, ease the panels there. A drag and a window resize follow you as they are.
const EASED = new Set(["step-key", "collapse", "handle-reset", "imperative"])

export type ResizableProps = Omit<ComponentProps<typeof SdkResizable>, "className"> & { className?: string }

/** Panels side by side, or stacked with orientation="vertical", with handles between them. Give it a size. */
export function Resizable({ className, onLayoutChange, ...props }: ResizableProps) {
  const root = useRef<HTMLDivElement>(null)
  return (
    <SdkResizable
      {...props}
      ref={root}
      onLayoutChange={(layout, details) => {
        // Set before the panels move, so the first press eases too.
        root.current?.toggleAttribute("data-easing", EASED.has(details.reason))
        onLayoutChange?.(layout, details)
      }}
      className={cn(
        "size-full",
        "[&[data-easing]>[data-slot=resizable-panel]]:transition-[flex-basis,flex-grow] [&[data-easing]>[data-slot=resizable-panel]]:duration-200 [&[data-easing]>[data-slot=resizable-panel]]:ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:[&[data-easing]>[data-slot=resizable-panel]]:transition-none",
        className,
      )}
    />
  )
}

/** One pane. Sizes are percentages, or strings like "240px". */
export function ResizablePanel({ className, ...props }: Styled<ComponentProps<typeof SdkResizablePanel>>) {
  return <SdkResizablePanel {...props} className={cn("min-h-0 min-w-0 overflow-hidden", className)} />
}

export type ResizableHandleProps = Styled<ComponentProps<typeof SdkResizableHandle>> & {
  /** A grip in the middle of the line, to show it can be dragged. */
  grip?: boolean
  /** Names the handle, like "Resize files". */
  "aria-label": string
}

/** The line between two panels. Drag it, or focus it and use the arrow keys; Enter collapses a collapsible panel beside it. */
export function ResizableHandle({ grip = false, className, ...props }: ResizableHandleProps) {
  return (
    <SdkResizableHandle
      {...props}
      className={cn(
        "group/handle relative flex shrink-0 items-center justify-center bg-(--glass-border) outline-none",
        "data-[orientation=horizontal]:w-px data-[orientation=horizontal]:self-stretch data-[orientation=vertical]:h-px data-[orientation=vertical]:w-full",
        // The line lights up while you can take it, and while you hold it.
        "transition-colors duration-150 motion-reduce:transition-none",
        "not-data-[disabled]:data-hovering:bg-primary data-dragging:bg-primary focus-visible:bg-primary",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        // High Contrast paints over fills, so the line takes the system's colours there.
        "forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none forced-colors:data-dragging:bg-[Highlight] forced-colors:not-data-[disabled]:data-hovering:bg-[Highlight]",
        className,
      )}
    >
      {grip && (
        <span
          aria-hidden="true"
          className={cn(
            // shrink-0, or the 1px line squeezes it to its own width.
            "z-10 shrink-0 rounded-full bg-inherit",
            "group-data-[orientation=horizontal]/handle:h-6 group-data-[orientation=horizontal]/handle:w-1 group-data-[orientation=vertical]/handle:h-1 group-data-[orientation=vertical]/handle:w-6",
            // Held, it stretches along the line.
            "transition-[scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
            "group-data-dragging/handle:group-data-[orientation=horizontal]/handle:scale-y-133 group-data-dragging/handle:group-data-[orientation=vertical]/handle:scale-x-133",
          )}
        />
      )}
    </SdkResizableHandle>
  )
}
