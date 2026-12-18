"use client"

import {
  HoverCard as SdkHoverCard,
  HoverCardContent as SdkHoverCardContent,
  HoverCardTrigger as SdkHoverCardTrigger,
} from "@ui-sdk/react/hover-card"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

const SHELL = [
  "z-50 flex max-w-(--available-width) origin-(--transform-origin) flex-col gap-3 rounded-xl border border-(--glass-border) bg-(--surface-blur) p-4 text-start text-foreground",
  "backdrop-blur-[32px] backdrop-saturate-[1.8]",
  "shadow-[inset_0_1px_0_var(--glass-highlight),inset_0_-1px_0_var(--glass-shade),0_8px_32px_var(--shadow-deep)]",
  "transition-[opacity,scale,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:duration-[120ms]",
  "data-ending-style:scale-97 data-ending-style:opacity-0 data-starting-style:scale-97 data-starting-style:opacity-0",
  "data-[side=bottom]:data-starting-style:-translate-y-2 data-[side=top]:data-starting-style:translate-y-2",
  "data-[side=left]:data-starting-style:translate-x-2 data-[side=right]:data-starting-style:-translate-x-2",
  "motion-reduce:transition-opacity motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100 motion-reduce:data-starting-style:translate-none",
].join(" ")

export type HoverCardProps = ComponentProps<typeof SdkHoverCard>

/** Holds the link and its preview. */
export function HoverCard({ delay = 40, closeDelay = 120, ...props }: HoverCardProps) {
  return <SdkHoverCard {...props} delay={delay} closeDelay={closeDelay} />
}

export type HoverCardTriggerProps = ComponentProps<typeof SdkHoverCardTrigger>

/** The link. It still follows its href. */
export function HoverCardTrigger({ className, ...props }: HoverCardTriggerProps) {
  return (
    <SdkHoverCardTrigger
      {...props}
      className={cn("rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", className)}
    />
  )
}

export type HoverCardContentProps = ComponentProps<typeof SdkHoverCardContent>

export function HoverCardContent({
  className,
  side = "bottom",
  align = "start",
  sideOffset = 8,
  collisionPadding = 16,
  render,
  ...props
}: HoverCardContentProps) {
  return (
    <SdkHoverCardContent
      {...props}
      side={side}
      align={align}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      // A span: the card renders in place, and a div inside the sentence's <p> is invalid HTML.
      render={render ?? <span />}
      className={cn(SHELL, className)}
    />
  )
}
