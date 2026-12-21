"use client"

import {
  AlertDialog as SdkAlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent as SdkAlertDialogContent,
  AlertDialogDescription as SdkAlertDialogDescription,
  AlertDialogTitle as SdkAlertDialogTitle,
  AlertDialogTrigger as SdkAlertDialogTrigger,
} from "@ui-sdk/react/alert-dialog"
import { createContext, useContext, useRef, useState, type ComponentProps, type ReactNode, type RefObject } from "react"
import { createPortal } from "react-dom"
import { Button, type ButtonProps } from "@/components/ily2a/button"
import { cn } from "@/lib/utils"

type Styled<P> = Omit<P, "className" | "children"> & { className?: string; children?: ReactNode }

const Panel = createContext<RefObject<HTMLDivElement | null> | null>(null)
const ErrorSlot = createContext<HTMLElement | null>(null)

export type AlertDialogProps = ComponentProps<typeof SdkAlertDialog>

/** A question that wants an answer: a press outside doesn't close it, it only makes it nudge. */
export function AlertDialog({ onDismissAttempt, ...props }: AlertDialogProps) {
  const panel = useRef<HTMLDivElement>(null)
  return (
    <Panel value={panel}>
      <SdkAlertDialog
        {...props}
        onDismissAttempt={(details) => {
          onDismissAttempt?.(details)
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
          panel.current?.animate({ scale: ["1", "1.025", "1"] }, { duration: 260, easing: "cubic-bezier(0.23, 1, 0.32, 1)" })
        }}
      />
    </Panel>
  )
}

/** The button that opens it. Pass your button as render. */
export const AlertDialogTrigger = SdkAlertDialogTrigger

export type AlertDialogContentProps = Omit<Styled<ComponentProps<typeof SdkAlertDialogContent>>, "ref">

export function AlertDialogContent({ className, ...props }: AlertDialogContentProps) {
  return (
    <>
      <AlertDialogBackdrop className="fixed inset-0 bg-(--surface-blur) backdrop-blur-sm transition-opacity duration-200 data-ending-style:duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <SdkAlertDialogContent
        {...props}
        ref={useContext(Panel)}
        className={cn(
          // Fixed on every side with auto margins and a fitted height: centred, and as tall as what's in it.
          "fixed inset-5 m-auto flex h-fit max-h-[calc(100dvh-2.5rem)] max-w-110 flex-col gap-5 overflow-y-auto overscroll-contain rounded-xl border border-primary bg-(--surface-blur) p-6 text-foreground outline-none backdrop-blur-xl",
          "transition-[opacity,scale] duration-200 data-ending-style:duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
          "data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0",
          "motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100",
          className,
        )}
      />
    </>
  )
}

export type AlertDialogTitleProps = Styled<ComponentProps<typeof SdkAlertDialogTitle>>

/** The question. Every alert dialog needs one. */
export function AlertDialogTitle({ className, ...props }: AlertDialogTitleProps) {
  return <SdkAlertDialogTitle {...props} className={cn("text-xl leading-[1.3] font-bold tracking-[-0.01em] text-balance", className)} />
}

export type AlertDialogDescriptionProps = Styled<ComponentProps<typeof SdkAlertDialogDescription>>

/** What happens if they say yes. */
export function AlertDialogDescription({ className, ...props }: AlertDialogDescriptionProps) {
  return <SdkAlertDialogDescription {...props} className={cn("-mt-3 text-sm leading-normal text-pretty text-muted-foreground", className)} />
}

/** The answers. Side by side at the end, or stacked when there's no room. */
export function AlertDialogFooter({ className, ...props }: ComponentProps<"div">) {
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  return (
    <ErrorSlot value={slot}>
      <div className="@container flex shrink-0 flex-col gap-3">
        {/* The action's error lands here, so it's read where it's seen: before the buttons. */}
        <div ref={setSlot} className="contents" />
        <div {...props} className={cn("flex flex-col gap-3 @xs:flex-row @xs:flex-wrap @xs:justify-end", className)} />
      </div>
    </ErrorSlot>
  )
}

type AnswerProps = Pick<ButtonProps, "variant" | "size" | "className"> & { children?: ReactNode }

export type AlertDialogCancelProps = AnswerProps & { onClick?: ComponentProps<typeof AlertDialogClose>["onClick"] }

/** The way out. Put it first: it's the one that gets focus. */
export function AlertDialogCancel({ variant = "glass", size, className, children, onClick }: AlertDialogCancelProps) {
  return (
    <AlertDialogClose onClick={onClick} render={<Button variant={variant} size={size} className={className} />}>
      {children}
    </AlertDialogClose>
  )
}

export type AlertDialogActionProps = AnswerProps & {
  /** What yes does. Return a promise and the dialog waits for it, with a spinner in the button. */
  action?: ComponentProps<typeof AlertDialogClose>["action"]
  /** Shown over the buttons when the promise fails. The dialog stays open for another try. */
  error?: ReactNode
}

/** The yes. */
export function AlertDialogAction({
  variant = "destructive",
  size,
  className,
  children,
  action,
  error = "That didn't work. Try again.",
}: AlertDialogActionProps) {
  const slot = useContext(ErrorSlot)
  const message = (
    <p role="alert" className="text-sm leading-normal text-destructive @xs:text-right">
      {error}
    </p>
  )
  return (
    <AlertDialogClose
      value="confirm"
      action={
        action &&
        ((event, details) => {
          const result = action(event, details)
          // A promise can fail without saying why, and the part would take that for no error.
          return result instanceof Promise ? result.catch((reason: unknown) => { throw reason ?? new Error("The action failed") }) : result
        })
      }
      render={(props, state) => (
        <>
          {state.error != null && (slot ? createPortal(message, slot) : message)}
          <Button {...(props as ButtonProps)} variant={variant} size={size} loading={state.pending} className={className}>
            {children}
          </Button>
        </>
      )}
    />
  )
}
