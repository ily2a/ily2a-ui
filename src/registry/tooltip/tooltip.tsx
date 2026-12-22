"use client"

import { useShortcutHint } from "@ui-sdk/react/shortcuts"
import {
  createTooltipController,
  Tooltip as SdkTooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
  type TooltipController,
} from "@ui-sdk/react/tooltip"
import { createContext, useContext, useState, type ComponentProps, type ReactElement, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const DELAY = 300

const TIP = [
  "z-50 flex w-max max-w-[min(16rem,var(--available-width))] items-center rounded-lg border border-(--glass-border) bg-(--surface-blur) px-2.5 py-1.5 text-sm leading-[1.4] font-medium text-pretty text-foreground shadow-[0_8px_32px_var(--shadow-deep)] backdrop-blur-xl",
  // It grows out of its trigger, and leaves faster than it came.
  "origin-(--transform-origin) duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
  "data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-97 data-starting-style:opacity-0",
  "motion-reduce:data-starting-style:scale-100",
].join(" ")

interface Tip {
  label: ReactNode
  shortcut?: string
}

const Shared = createContext<TooltipController<Tip> | null>(null)

type Place = Pick<ComponentProps<typeof TooltipContent>, "side" | "align" | "sideOffset">
type Options = Pick<ComponentProps<typeof SdkTooltip>, "delay" | "closeDelay" | "type">

function Keys({ shortcut }: { shortcut: string }) {
  return (
    <>
      {/* The keys are a gap away from the words, which a screen reader can't see: it reads a comma. */}
      <span className="sr-only">, </span>
      <TooltipShortcut shortcut={shortcut} className="ml-2.5 shrink-0 text-xs text-muted-foreground" />
    </>
  )
}

function SharedTrigger({ shortcut, ...props }: ComponentProps<typeof TooltipTrigger> & { shortcut: string }) {
  const { ariaKeyshortcuts } = useShortcutHint(shortcut)
  return <TooltipTrigger {...props} aria-keyshortcuts={ariaKeyshortcuts} />
}

export type TooltipProps = Place &
  Options &
  Pick<ComponentProps<typeof SdkTooltip>, "disabled" | "toggleable" | "closeOnPress" | "open" | "defaultOpen" | "onOpenChange"> & {
    /** A few words of plain text. Nothing to press: nobody can reach it. */
    label: ReactNode
    /** The keys its button answers to, like "mod+b". It shows them, and doesn't bind them. */
    shortcut?: string
    className?: string
    /** The button it's about. */
    children: ReactElement
  }

/** A hint on hover and keyboard focus. In a TooltipGroup, the group's props win and only label and shortcut count. */
export function Tooltip({ label, shortcut, side, align, sideOffset = 8, delay = DELAY, className, children, ...options }: TooltipProps) {
  const shared = useContext(Shared)

  if (shared) {
    const trigger = { controller: shared, payload: { label, shortcut } satisfies Tip, render: children }
    return shortcut ? <SharedTrigger {...trigger} shortcut={shortcut} /> : <TooltipTrigger {...trigger} />
  }

  return (
    <SdkTooltip {...options} delay={delay} shortcut={shortcut}>
      <TooltipTrigger render={children} />
      <TooltipContent
        side={side}
        align={align}
        sideOffset={sideOffset}
        // Straight after another tooltip, it's just there.
        className={cn(TIP, "transition-[opacity,scale] data-instant:transition-none", className)}
      >
        {label}
        {shortcut && <Keys shortcut={shortcut} />}
      </TooltipContent>
    </SdkTooltip>
  )
}

export type TooltipGroupProps = Place &
  Options & {
    className?: string
    children: ReactNode
  }

/** One tooltip for a row of buttons: it glides from one to the next. Give each button its own name. */
export function TooltipGroup({ side, align, sideOffset = 8, delay = DELAY, className, children, ...options }: TooltipGroupProps) {
  const [controller] = useState(() => createTooltipController<Tip>())

  return (
    <Shared value={controller}>
      {children}
      <SdkTooltip {...options} delay={delay} controller={controller}>
        <TooltipContent<Tip>
          side={side}
          align={align}
          sideOffset={sideOffset}
          className={cn(TIP, "transition-[opacity,scale,left,top] motion-reduce:transition-opacity", className)}
        >
          {({ payload }) =>
            payload && (
              <>
                {payload.label}
                {payload.shortcut && <Keys shortcut={payload.shortcut} />}
              </>
            )
          }
        </TooltipContent>
      </SdkTooltip>
    </Shared>
  )
}
