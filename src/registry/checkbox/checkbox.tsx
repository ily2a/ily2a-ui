"use client"

import { Checkbox as SdkCheckbox, CheckboxGroup as SdkCheckboxGroup } from "@ui-sdk/react/checkbox"
import { Field, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/react/field"
import { motion, useReducedMotion } from "motion/react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const DRAW = { pathLength: { duration: 0.32, ease: EASE_OUT }, opacity: { duration: 0 } }
const ERASE = { pathLength: { duration: 0.18, ease: [0.55, 0, 1, 0.45] as const }, opacity: { duration: 0, delay: 0.18 } }

// Hugeicons tick-02, a third bigger about its centre, and minus-sign.
const TICK = "M2.667 14.667L7.333 19.333L21.333 4.667"
const DASH = "M4 12H20"

const MESSAGE = "text-xs leading-normal"

/** A stroke that draws itself on, and erases itself off. */
function Stroke({ d, on }: { d: string; on: boolean }) {
  const reduced = useReducedMotion()
  return (
    <motion.path
      d={d}
      initial={false}
      animate={{ pathLength: on || reduced ? 1 : 0, pathSpacing: 1, opacity: on ? 1 : 0 }}
      transition={reduced ? { duration: 0 } : on ? DRAW : ERASE}
    />
  )
}

type Shared = {
  label?: ReactNode
  /** A line under the label. */
  description?: ReactNode
  /** Your own error, like one from the server: it shows as invalid while it's set. */
  error?: ReactNode
  className?: string
}

function Messages({ description, error }: Pick<Shared, "description" | "error">) {
  return (
    <>
      {description && <FieldDescription className={cn(MESSAGE, "text-muted-foreground")}>{description}</FieldDescription>}
      {error ? (
        <div aria-live="polite">
          <FieldError match className={cn(MESSAGE, "text-destructive")}>{error}</FieldError>
        </div>
      ) : (
        <FieldError className={cn(MESSAGE, "text-destructive")} />
      )}
    </>
  )
}

export type CheckboxProps = Omit<ComponentProps<typeof SdkCheckbox>, "className" | "style" | "render" | "children"> & Shared

/** A box, its label and a line under it. Without a label, give it an aria-label. */
export function Checkbox({ label, description, error, className, disabled, ...rest }: CheckboxProps) {
  return (
    <Field
      disabled={disabled}
      invalid={error ? true : undefined}
      className={cn("flex items-start gap-3 data-[disabled]:opacity-50", className)}
    >
      <SdkCheckbox
        {...rest}
        disabled={disabled}
        className={cn(
          "relative mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border border-(--field-border) bg-(--field) text-primary-foreground outline-none after:absolute after:-inset-2",
          "transition-[background-color,border-color,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:not-data-[disabled]:not-data-readonly:scale-90 motion-reduce:transition-none",
          "data-[checked]:border-primary data-[checked]:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary data-invalid:border-destructive",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[disabled]:cursor-not-allowed",
        )}
        render={(props, state) => (
          <button {...props}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
              <Stroke d={TICK} on={state.checked} />
              <Stroke d={DASH} on={state.indeterminate} />
            </svg>
          </button>
        )}
      />
      {(label || description || error) && (
        <div className="flex min-w-0 flex-col gap-1">
          {label && <FieldLabel className="text-base leading-normal text-foreground select-none">{label}</FieldLabel>}
          <Messages description={description} error={error} />
        </div>
      )}
    </Field>
  )
}

export type CheckboxGroupProps = Omit<ComponentProps<typeof SdkCheckboxGroup>, "className" | "style" | "render"> & Shared

/** Checkboxes under one name. Its value is the list of the ones that are checked. */
export function CheckboxGroup({ label, description, error, className, disabled, children, ...rest }: CheckboxGroupProps) {
  return (
    <Field disabled={disabled} invalid={error ? true : undefined} className={cn("flex flex-col gap-3", className)}>
      {label && <FieldLabel className={cn("text-sm leading-normal font-medium text-foreground", disabled && "opacity-50")}>{label}</FieldLabel>}
      <SdkCheckboxGroup {...rest} disabled={disabled} className="flex flex-col gap-3">
        {children}
      </SdkCheckboxGroup>
      <Messages description={description} error={error} />
    </Field>
  )
}
