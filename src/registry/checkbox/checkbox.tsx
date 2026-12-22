"use client"

import { Checkbox as SdkCheckbox, CheckboxGroup as SdkCheckboxGroup } from "@ui-sdk/react/checkbox"
import { Field, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/react/field"
import { motion, useReducedMotion } from "motion/react"
import { useState, type ComponentProps, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const DRAW = { pathLength: { duration: 0.32, ease: EASE_OUT }, opacity: { duration: 0 } }
// Gone before the box has emptied behind it.
const ERASE = { pathLength: { duration: 0.12, ease: EASE_OUT }, opacity: { duration: 0.12 } }
const BEND = { duration: 0.24, ease: EASE_OUT }

// Hugeicons tick-02, a third bigger about its centre, and minus-sign.
const TICK = "M2.667 14.667L7.333 19.333L21.333 4.667"
// The dash has the tick's three points, so one can bend into the other.
const DASH = "M4 12L9 12L20 12"

const MESSAGE = "text-xs leading-normal"
// It reaches over the gap to the box and halfway to the next row, so a click there counts too.
const LABEL = "-my-1.5 -ms-3 cursor-pointer py-1.5 ps-3 text-base leading-normal text-foreground select-none data-[disabled]:cursor-not-allowed"

/** One stroke for both marks: it draws itself on, erases itself off, and bends from dash to tick. */
function Mark({ checked, indeterminate }: { checked: boolean; indeterminate: boolean }) {
  const reduced = useReducedMotion()
  const shape = indeterminate ? DASH : checked ? TICK : null
  const [mark, setMark] = useState({ shape, d: shape ?? TICK, bends: false })
  // While it erases, it keeps the shape it had.
  if (shape !== mark.shape) setMark({ shape, d: shape ?? mark.d, bends: shape !== null && mark.shape !== null })

  return (
    <motion.path
      initial={false}
      animate={{ d: mark.d, pathLength: shape ? 1 : 0, pathSpacing: 1, opacity: shape ? 1 : 0 }}
      transition={reduced ? { duration: 0 } : { ...(shape ? DRAW : ERASE), d: mark.bends ? BEND : { duration: 0 } }}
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
      className={cn("relative flex items-start gap-3 data-[disabled]:opacity-50", className)}
    >
      <SdkCheckbox
        {...rest}
        disabled={disabled}
        className={cn(
          "relative mt-0.5 grid size-5 shrink-0 cursor-pointer place-items-center rounded-md border border-(--field-border) bg-(--field) text-primary-foreground outline-none after:absolute after:-inset-2",
          "transition-[background-color,border-color,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:not-data-[disabled]:not-data-readonly:scale-95 motion-reduce:transition-none",
          "data-[checked]:border-primary data-[checked]:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary data-invalid:border-destructive",
          "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[disabled]:cursor-not-allowed",
        )}
        render={(props, state) => (
          <button {...props}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
              <Mark checked={state.checked} indeterminate={state.indeterminate} />
            </svg>
          </button>
        )}
      />
      {(label || description || error) && (
        <div className="flex min-w-0 flex-col gap-1">
          {label && <FieldLabel className={LABEL}>{label}</FieldLabel>}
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
    <Field disabled={disabled} invalid={error ? true : undefined} className={cn("relative flex flex-col gap-3", className)}>
      {label && <FieldLabel className={cn("text-sm leading-normal font-medium text-foreground", disabled && "opacity-50")}>{label}</FieldLabel>}
      <SdkCheckboxGroup {...rest} disabled={disabled} className="flex flex-col gap-3">
        {children}
      </SdkCheckboxGroup>
      <Messages description={description} error={error} />
    </Field>
  )
}
