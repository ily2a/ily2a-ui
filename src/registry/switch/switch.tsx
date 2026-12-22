"use client"

import { Field, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/react/field"
import { Switch as SdkSwitch, SwitchThumb } from "@ui-sdk/react/switch"
import { motion, useReducedMotion } from "motion/react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const DRAW = { pathLength: { duration: 0.32, ease: [0.23, 1, 0.32, 1] as const, delay: 0.1 }, opacity: { duration: 0, delay: 0.1 } }
const ERASE = { pathLength: { duration: 0.12, ease: [0.55, 0, 1, 0.45] as const }, opacity: { duration: 0, delay: 0.12 } }
const EASE = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
const MESSAGE = "text-xs leading-normal"

// Hugeicons tick-02, a third bigger about its centre: on reads without its colour.
function Tick({ on }: { on: boolean }) {
  const reduced = useReducedMotion()
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-2.5 text-primary forced-colors:text-[Highlight]" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
      <motion.path
        d="M2.667 14.667L7.333 19.333L21.333 4.667"
        initial={false}
        animate={{ pathLength: on ? 1 : 0, pathSpacing: 1, opacity: on ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : on ? DRAW : ERASE}
      />
    </svg>
  )
}

export type SwitchProps = Omit<ComponentProps<typeof SdkSwitch>, "className" | "style" | "render" | "children"> & {
  label?: ReactNode
  /** A line under the label. */
  description?: ReactNode
  /** Your own error, like one from the server: it shows as invalid while it's set. */
  error?: ReactNode
  className?: string
}

/** A label with its switch at the end of the row. Without a label, give it an aria-label. */
export function Switch({ label, description, error, className, disabled, ...rest }: SwitchProps) {
  return (
    <Field
      disabled={disabled}
      invalid={error ? true : undefined}
      className={cn("relative flex items-start justify-between gap-6 data-[disabled]:opacity-50", className)}
    >
      {(label || description || error) && (
        <div className="flex min-w-0 flex-col gap-1">
          {label && <FieldLabel className="text-base leading-normal text-foreground select-none">{label}</FieldLabel>}
          {description && <FieldDescription className={cn(MESSAGE, "text-muted-foreground")}>{description}</FieldDescription>}
          {error ? (
            <div aria-live="polite">
              <FieldError match className={cn(MESSAGE, "text-destructive")}>{error}</FieldError>
            </div>
          ) : (
            <FieldError className={cn(MESSAGE, "text-destructive")} />
          )}
        </div>
      )}
      <SdkSwitch
        {...rest}
        disabled={disabled}
        className={cn(
          "group relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-(--field-border) bg-(--field) p-0.75 outline-none after:absolute after:-inset-2 transition-colors",
          "data-[checked]:border-primary data-[checked]:bg-primary data-invalid:border-destructive forced-colors:data-[checked]:bg-[Highlight]",
          "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[disabled]:cursor-not-allowed",
          EASE,
        )}
      >
        <SwitchThumb
          className={cn(
            // It stretches towards where it's going while it's held.
            "grid h-4 w-4 place-items-center rounded-full bg-muted-foreground transition-[translate,width,background-color] group-active:not-group-data-[disabled]:w-5 forced-colors:bg-[CanvasText] forced-colors:data-[checked]:bg-[HighlightText]",
            "data-[checked]:translate-x-5 data-[checked]:bg-primary-foreground group-active:data-[checked]:translate-x-4 rtl:data-[checked]:-translate-x-5 rtl:group-active:data-[checked]:-translate-x-4",
            EASE,
          )}
          render={(props, state) => (
            <span {...props}>
              <Tick on={state.checked} />
            </span>
          )}
        />
      </SdkSwitch>
    </Field>
  )
}
