"use client"

import { Toggle as SdkToggle, ToggleGroup as SdkToggleGroup } from "@ui-sdk/react/toggle"
import { createContext, useContext, useLayoutEffect, useRef, type ComponentProps, type ReactNode } from "react"
import { cn } from "@/lib/utils"

type Styled<P> = Omit<P, "className" | "children"> & { className?: string; children?: ReactNode }

export type ToggleSize = "sm" | "default" | "lg"

// Heights: 36, 44 and 56px. Square until there's a label.
const sizes: Record<ToggleSize, string> = {
  sm: "h-9 min-w-9 px-2.5 text-sm",
  default: "h-11 min-w-11 px-3 text-sm",
  lg: "h-14 min-w-14 px-4 text-base",
}

// In a group the heights are the group's, less its edge and its padding.
const grouped: Record<ToggleSize, string> = {
  sm: "h-7.5 min-w-8 px-2.5 text-sm",
  default: "h-9.5 min-w-10 px-3 text-sm",
  lg: "h-12.5 min-w-13 px-4 text-base",
}

const EASE = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"

const Group = createContext<{ size: ToggleSize; multiple: boolean } | null>(null)

export type ToggleProps = Styled<ComponentProps<typeof SdkToggle>> & {
  /** 36, 44 or 56px tall. In a group, the group's. */
  size?: ToggleSize
}

/** A button that stays on until it's pressed again. With only an icon, name it with aria-label. */
export function Toggle({ size = "default", className, ...props }: ToggleProps) {
  const group = useContext(Group)
  return (
    <SdkToggle
      {...props}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 leading-[1.4] font-medium whitespace-nowrap text-muted-foreground select-none",
        "transition-[color,background-color,border-color,scale]",
        "data-pressed:text-foreground [@media(any-hover:hover)_and_(any-pointer:fine)]:not-data-[disabled]:hover:text-foreground",
        "forced-colors:data-pressed:forced-color-adjust-none forced-colors:data-pressed:bg-[Highlight] forced-colors:data-pressed:text-[HighlightText]!",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        EASE,
        // The icon dips under the press and springs back past its size.
        "[&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:transition-[scale,fill] [&_svg]:duration-300 [&_svg]:ease-[cubic-bezier(0.34,1.8,0.64,1)] motion-reduce:[&_svg]:transition-none",
        "motion-safe:not-data-[disabled]:active:[&_svg]:scale-95 motion-safe:not-data-[disabled]:active:[&_svg]:duration-100",
        group
          ? ["rounded-md outline-none focus-visible:outline-hidden focus-visible:forced-colors:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset forced-colors:data-pressed:outline-[HighlightText]", grouped[group.size], group.multiple && "data-pressed:bg-(--switch-thumb)"]
          : [
              "rounded-lg border border-(--glass-border) bg-(--glass-bg) data-pressed:border-primary data-pressed:bg-(--switch-thumb)",
              "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring forced-colors:data-pressed:outline-[CanvasText]",
              sizes[size],
            ],
        className,
      )}
    />
  )
}

/** Slides under the pressed toggle. It fades in where it's needed when nothing was pressed, and out when the pressed one is let go. Pagination and Calendar slide it too. */
export function SlidingThumb({ on = "aria-pressed", value = "true", className }: { on?: string; value?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const thumb = ref.current
    const group = thumb?.parentElement
    if (!thumb || !group) return

    // By aria-pressed: a Tooltip around a toggle gives it another data-slot.
    const place = (move: "slide" | "jump") => {
      const pressed = group.querySelector<HTMLElement>(`[${on}=${value}]`)
      thumb.toggleAttribute("data-sliding", move === "slide" && !!pressed && thumb.hasAttribute("data-visible"))
      thumb.toggleAttribute("data-visible", !!pressed)
      if (!pressed) return
      thumb.style.left = `${pressed.offsetLeft}px`
      thumb.style.top = `${pressed.offsetTop}px`
      thumb.style.width = `${pressed.offsetWidth}px`
      thumb.style.height = `${pressed.offsetHeight}px`
    }

    // The first time it takes over from the fill the server drew, so nothing should move.
    thumb.style.transition = "none"
    place("jump")
    void thumb.offsetWidth
    thumb.style.transition = ""

    const presses = new MutationObserver(() => place("slide"))
    presses.observe(group, { subtree: true, childList: true, attributeFilter: [on] })
    let first = true
    const resizes = new ResizeObserver(() => {
      // It reports once on its own, as it starts.
      if (!first) place("jump")
      first = false
    })
    resizes.observe(group)
    return () => {
      presses.disconnect()
      resizes.disconnect()
    }
  }, [on, value])

  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="toggle-thumb"
      className={cn(
        "pointer-events-none absolute -z-10 rounded-md bg-(--switch-thumb) opacity-0 shadow-[0_1px_2px_var(--shadow-deep)]",
        "transition-opacity data-sliding:transition-[opacity,left,top,width,height] motion-reduce:data-sliding:transition-none data-visible:opacity-100",
        EASE,
        className,
      )}
    />
  )
}

export type ToggleGroupProps = Styled<ComponentProps<typeof SdkToggleGroup>> & {
  /** 36, 44 or 56px tall. */
  size?: ToggleSize
}

/** Toggles that share a value. One at a time, or several with multiple. Name it with aria-label. */
export function ToggleGroup({ size = "default", multiple = false, className, children, ...props }: ToggleGroupProps) {
  return (
    <Group value={{ size, multiple }}>
      <SdkToggleGroup
        {...props}
        multiple={multiple}
        className={cn(
          "relative isolate flex w-fit max-w-full shrink-0 gap-0.5 overflow-x-auto rounded-lg border border-(--glass-border) bg-(--glass-bg) p-0.5 [scrollbar-width:none]",
          "data-[orientation=vertical]:flex-col",
          // The thumb is measured in the browser. Until then, like in the server's HTML, the pressed toggle wears its fill itself.
          "[&:has([data-slot=toggle-thumb]:not([data-visible]))_[aria-pressed=true]]:bg-(--switch-thumb)",
          className,
        )}
      >
        {!multiple && <SlidingThumb />}
        {children}
      </SdkToggleGroup>
    </Group>
  )
}
