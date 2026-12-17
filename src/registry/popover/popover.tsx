"use client"

import {
  Popover as SdkPopover,
  PopoverClose as SdkPopoverClose,
  PopoverContent as SdkPopoverContent,
  PopoverDescription as SdkPopoverDescription,
  PopoverTitle as SdkPopoverTitle,
  PopoverTrigger as SdkPopoverTrigger,
} from "@ui-sdk/react/popover"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

type Styled<P> = Omit<P, "className" | "children"> & { className?: string; children?: ReactNode }

export type PopoverProps = Omit<ComponentProps<typeof SdkPopover>, "presentation">

/** Holds the trigger and the content. */
export function Popover(props: PopoverProps) {
  return <SdkPopover {...props} />
}

/** The button that opens it. Pass your button as render. */
export const PopoverTrigger = SdkPopoverTrigger
/** Closes it. Pass your button as render. */
export const PopoverClose = SdkPopoverClose

export type PopoverContentProps = Styled<ComponentProps<typeof SdkPopoverContent>>

export function PopoverContent({ className, sideOffset = 8, ...props }: PopoverContentProps) {
  return (
    <SdkPopoverContent
      {...props}
      sideOffset={sideOffset}
      className={cn(
        "z-50 flex max-h-(--available-height) w-72 max-w-(--available-width) flex-col gap-4 overflow-y-auto overscroll-contain rounded-xl border border-(--glass-border) bg-popover p-4 text-popover-foreground shadow-[0_8px_32px_var(--shadow-deep)] outline-none",
        // It grows out of its trigger, and leaves faster than it came.
        "origin-(--transform-origin) transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-97 data-starting-style:opacity-0",
        "motion-reduce:transition-opacity motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100",
        className,
      )}
    />
  )
}

export type PopoverTitleProps = Styled<ComponentProps<typeof SdkPopoverTitle>>

/** Names the popover. Without one, give PopoverContent an aria-label. */
export function PopoverTitle({ className, ...props }: PopoverTitleProps) {
  return <SdkPopoverTitle {...props} className={cn("text-base leading-[1.3] font-bold tracking-[-0.01em] text-balance", className)} />
}

export type PopoverDescriptionProps = Styled<ComponentProps<typeof SdkPopoverDescription>>

export function PopoverDescription({ className, ...props }: PopoverDescriptionProps) {
  return <SdkPopoverDescription {...props} className={cn("-mt-3 text-sm leading-normal text-pretty text-muted-foreground", className)} />
}
