"use client"

import {
  Dialog as SdkDialog,
  DialogBackdrop,
  DialogClose as SdkDialogClose,
  DialogContent as SdkDialogContent,
  DialogDescription as SdkDialogDescription,
  DialogTitle as SdkDialogTitle,
  DialogTrigger as SdkDialogTrigger,
} from "@ui-sdk/react/dialog"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

type Styled<P> = Omit<P, "className" | "children"> & { className?: string; children?: ReactNode }

// The sheet moves itself and dims the page with its own progress, so only the
// centred dialog gets transitions.
const PANEL = [
  "flex flex-col gap-5 border border-primary bg-(--surface-blur) p-6 text-foreground outline-none backdrop-blur-xl",
  // Fixed on every side with auto margins and a fitted height: centred, and
  // as tall as what's in it, up to the screen that's left above a keyboard.
  "data-[presentation=dialog]:fixed data-[presentation=dialog]:inset-5 data-[presentation=dialog]:bottom-[calc(1.25rem+var(--keyboard-inset,0px))] data-[presentation=dialog]:m-auto data-[presentation=dialog]:h-fit data-[presentation=dialog]:max-h-[calc(100dvh-2.5rem-var(--keyboard-inset,0px))] data-[presentation=dialog]:max-w-120 data-[presentation=dialog]:rounded-xl",
  // It closes quicker than it opens, as every popup does.
  "data-[presentation=dialog]:transition-[opacity,scale] data-[presentation=dialog]:duration-200 data-[presentation=dialog]:ease-[cubic-bezier(0.23,1,0.32,1)] data-[presentation=dialog]:data-ending-style:duration-150",
  "data-[presentation=dialog]:data-ending-style:scale-98 data-[presentation=dialog]:data-ending-style:opacity-0 data-[presentation=dialog]:data-starting-style:scale-98 data-[presentation=dialog]:data-starting-style:opacity-0",
  "motion-reduce:data-[presentation=dialog]:data-ending-style:scale-100 motion-reduce:data-[presentation=dialog]:data-starting-style:scale-100",
  // On a phone: full width, stuck to the bottom, over the home bar.
  "data-[presentation=sheet]:max-h-[85dvh] data-[presentation=sheet]:w-full data-[presentation=sheet]:rounded-t-xl data-[presentation=sheet]:border-b-0 data-[presentation=sheet]:pt-9 data-[presentation=sheet]:pb-[max(1.5rem,env(safe-area-inset-bottom))]",
].join(" ")

export type DialogProps = ComponentProps<typeof SdkDialog>

/** A dialog in the middle of the page. On a phone it's a sheet you drag down to close. */
export function Dialog({ presentation = "auto", ...props }: DialogProps) {
  return <SdkDialog {...props} presentation={presentation} />
}

/** The button that opens it. Pass your button as render. */
export const DialogTrigger = SdkDialogTrigger
/** Closes it. Pass your button as render. */
export const DialogClose = SdkDialogClose

export type DialogContentProps = Styled<ComponentProps<typeof SdkDialogContent>> & {
  /** Names the close button. */
  closeLabel?: string
}

export function DialogContent({ closeLabel = "Close", className, children, ...props }: DialogContentProps) {
  return (
    <>
      <DialogBackdrop className="fixed inset-0 bg-(--surface-blur) backdrop-blur-sm transition-opacity duration-200 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:opacity-0 has-[+[data-slot=dialog-viewport]]:transition-none" />
      <SdkDialogContent {...props} className={cn("group/dialog", PANEL, className)}>
        <span
          aria-hidden="true"
          className="absolute top-3 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-muted-foreground/50 group-data-[presentation=dialog]/dialog:hidden"
        />
        {children}
        <SdkDialogClose
          aria-label={closeLabel}
          className="absolute top-4 right-3 z-10 grid size-11 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none transition-[color,scale] duration-200 active:scale-95 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring motion-reduce:active:scale-100 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 5L5 19M5 5L19 19" />
          </svg>
        </SdkDialogClose>
      </SdkDialogContent>
    </>
  )
}

export type DialogTitleProps = Styled<ComponentProps<typeof SdkDialogTitle>>

/** Names the dialog. Every dialog needs one. */
export function DialogTitle({ className, ...props }: DialogTitleProps) {
  return <SdkDialogTitle {...props} className={cn("pr-12 text-xl leading-[1.3] font-bold tracking-[-0.01em] text-balance", className)} />
}

export type DialogDescriptionProps = Styled<ComponentProps<typeof SdkDialogDescription>>

export function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return <SdkDialogDescription {...props} className={cn("-mt-3 pr-12 text-sm leading-normal text-pretty text-muted-foreground", className)} />
}

/** The middle: it scrolls when it's too long, under a title and over buttons that stay put. */
export function DialogBody({ className, ...props }: ComponentProps<"div">) {
  // It reaches into the gaps around it and fades there, so a long text shows there's more.
  return (
    <div
      {...props}
      className={cn("-mx-6 -my-5 min-h-0 flex-1 overflow-y-auto overscroll-contain mask-y-from-[calc(100%-1rem)] px-6 py-5", className)}
    />
  )
}

/** The buttons. Side by side at the end, or stacked when there's no room. */
export function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className="@container shrink-0">
      <div {...props} className={cn("flex flex-col gap-3 @xs:flex-row @xs:justify-end", className)} />
    </div>
  )
}
