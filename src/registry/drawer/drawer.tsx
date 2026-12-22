"use client"

import {
  Drawer as SdkDrawer,
  DrawerBackdrop,
  DrawerClose as SdkDrawerClose,
  DrawerContent as SdkDrawerContent,
  DrawerDescription as SdkDrawerDescription,
  DrawerTitle as SdkDrawerTitle,
  DrawerTrigger as SdkDrawerTrigger,
} from "@ui-sdk/react/drawer"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

type Styled<P> = Omit<P, "className" | "children"> & { className?: string; children?: ReactNode }

// The drawer slides and dims the page itself. A fade here would fight the drag.
const PANEL = [
  "group/drawer flex min-h-0 flex-col gap-5 border border-primary bg-(--surface-blur) p-6 text-foreground outline-none backdrop-blur-xl",
  "data-[side=bottom]:max-h-[85dvh] data-[side=bottom]:w-full data-[side=bottom]:rounded-t-xl data-[side=bottom]:border-b-0 data-[side=bottom]:pt-9 data-[side=bottom]:pb-[max(1.5rem,env(safe-area-inset-bottom))]",
  "data-[side=top]:max-h-[85dvh] data-[side=top]:w-full data-[side=top]:rounded-b-xl data-[side=top]:border-t-0 data-[side=top]:pt-[max(1.5rem,env(safe-area-inset-top))] data-[side=top]:pb-9",
  "data-[side=left]:h-dvh data-[side=left]:w-full data-[side=left]:max-w-120 data-[side=left]:rounded-r-xl data-[side=left]:border-l-0 data-[side=left]:pr-9 data-[side=left]:pb-[max(1.5rem,env(safe-area-inset-bottom))]",
  "data-[side=right]:h-dvh data-[side=right]:w-full data-[side=right]:max-w-120 data-[side=right]:rounded-l-xl data-[side=right]:border-r-0 data-[side=right]:pl-9 data-[side=right]:pb-[max(1.5rem,env(safe-area-inset-bottom))]",
].join(" ")

const GRIP = [
  "absolute rounded-full bg-muted-foreground/50",
  "top-3 left-1/2 h-1 w-10 -translate-x-1/2",
  "group-data-[side=top]/drawer:top-auto group-data-[side=top]/drawer:bottom-3",
  "group-data-[side=left]/drawer:top-1/2 group-data-[side=left]/drawer:right-3 group-data-[side=left]/drawer:left-auto group-data-[side=left]/drawer:h-10 group-data-[side=left]/drawer:w-1 group-data-[side=left]/drawer:-translate-y-1/2 group-data-[side=left]/drawer:translate-x-0",
  "group-data-[side=right]/drawer:top-1/2 group-data-[side=right]/drawer:left-3 group-data-[side=right]/drawer:h-10 group-data-[side=right]/drawer:w-1 group-data-[side=right]/drawer:-translate-y-1/2 group-data-[side=right]/drawer:translate-x-0",
].join(" ")

const CLOSE = [
  "absolute top-4 right-3 z-10 grid size-11 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none transition-[color,scale] duration-200 active:scale-95 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring motion-reduce:active:scale-100 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground",
  "group-data-[side=left]/drawer:right-auto group-data-[side=left]/drawer:left-3",
].join(" ")

export type DrawerProps = ComponentProps<typeof SdkDrawer>

/** A sheet from the edge of the screen. It stays a sheet on a desktop. */
export function Drawer({ side = "bottom", ...props }: DrawerProps) {
  return <SdkDrawer {...props} side={side} />
}

/** The button that opens it. Pass your button as render. */
export const DrawerTrigger = SdkDrawerTrigger
/** Closes it. Pass your button as render. */
export const DrawerClose = SdkDrawerClose

export type DrawerContentProps = Styled<ComponentProps<typeof SdkDrawerContent>> & {
  /** Names the close button. */
  closeLabel?: string
}

export function DrawerContent({ closeLabel = "Close", className, children, ...props }: DrawerContentProps) {
  return (
    <>
      <DrawerBackdrop className="fixed inset-0 bg-(--surface-blur) backdrop-blur-sm" />
      <SdkDrawerContent {...props} className={cn(PANEL, className)}>
        <span aria-hidden="true" className={GRIP} />
        {children}
        <SdkDrawerClose aria-label={closeLabel} className={CLOSE}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 5L5 19M5 5L19 19" />
          </svg>
        </SdkDrawerClose>
      </SdkDrawerContent>
    </>
  )
}

export type DrawerTitleProps = Styled<ComponentProps<typeof SdkDrawerTitle>>

/** Names the drawer. Every drawer needs one. */
export function DrawerTitle({ className, ...props }: DrawerTitleProps) {
  return (
    <SdkDrawerTitle
      {...props}
      className={cn("pr-12 text-xl leading-[1.3] font-bold tracking-[-0.01em] text-balance group-data-[side=left]/drawer:pr-0 group-data-[side=left]/drawer:pl-12", className)}
    />
  )
}

export type DrawerDescriptionProps = Styled<ComponentProps<typeof SdkDrawerDescription>>

export function DrawerDescription({ className, ...props }: DrawerDescriptionProps) {
  return (
    <SdkDrawerDescription
      {...props}
      className={cn("-mt-3 pr-12 text-sm leading-normal text-pretty text-muted-foreground group-data-[side=left]/drawer:pr-0 group-data-[side=left]/drawer:pl-12", className)}
    />
  )
}

/** The middle: it scrolls when it's too long, under a title and over buttons that stay put. */
export function DrawerBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn("-mx-6 -my-5 min-h-0 flex-1 overflow-y-auto overscroll-contain mask-y-from-[calc(100%-1rem)] px-6 py-5", className)}
    />
  )
}

/** The buttons. Side by side at the end, or stacked when there's no room. */
export function DrawerFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className="@container shrink-0">
      <div {...props} className={cn("flex flex-col gap-3 @xs:flex-row @xs:justify-end", className)} />
    </div>
  )
}
