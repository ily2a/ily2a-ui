"use client"

import { Field, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/react/field"
import { Radio as SdkRadio, RadioGroup as SdkRadioGroup } from "@ui-sdk/react/radio"
import { motion, useReducedMotion, type Transition } from "motion/react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const POP: Transition = { type: "spring", stiffness: 500, damping: 25 }
const OUT: Transition = { duration: 0.15, ease: [0.23, 1, 0.32, 1] }
const INSTANT: Transition = { duration: 0 }

const MESSAGE = "text-xs leading-normal"
// It reaches over the gap to the box and halfway to the next row, so a click there counts too.
const LABEL = "-my-1.5 -ms-3 cursor-pointer py-1.5 ps-3 text-base leading-normal text-foreground select-none data-[disabled]:cursor-not-allowed"

export type RadioGroupProps = Omit<ComponentProps<typeof SdkRadioGroup>, "className" | "style" | "render"> & {
  /** Names the group. Without one, give it an aria-label. */
  label?: ReactNode
  /** A line under the group. */
  description?: ReactNode
  /** Your own error, like one from the server: the group shows as invalid while it's set. */
  error?: ReactNode
  className?: string
}

export function RadioGroup({ label, description, error, className, disabled, children, ...rest }: RadioGroupProps) {
  return (
    <Field disabled={disabled} invalid={error ? true : undefined} className={cn("flex flex-col gap-3", className)}>
      {label && <FieldLabel className={cn("text-sm leading-normal font-medium text-foreground", disabled && "opacity-50")}>{label}</FieldLabel>}
      <SdkRadioGroup {...rest} disabled={disabled} className="flex flex-col gap-3">
        {children}
      </SdkRadioGroup>
      {description && <FieldDescription className={cn(MESSAGE, "text-muted-foreground")}>{description}</FieldDescription>}
      {error ? (
        <div aria-live="polite">
          <FieldError match className={cn(MESSAGE, "text-destructive")}>{error}</FieldError>
        </div>
      ) : (
        <FieldError className={cn(MESSAGE, "text-destructive")} />
      )}
    </Field>
  )
}

function Dot({ on }: { on: boolean }) {
  const reduced = useReducedMotion()
  return (
    <motion.span
      aria-hidden="true"
      className="size-2 rounded-full bg-primary-foreground forced-colors:bg-[CanvasText]"
      initial={false}
      animate={{ scale: on ? 1 : 0 }}
      transition={reduced ? INSTANT : on ? POP : OUT}
    />
  )
}

export type RadioProps = Omit<ComponentProps<typeof SdkRadio>, "className" | "style" | "render" | "children"> & {
  label?: ReactNode
  /** A line under the label. */
  description?: ReactNode
  className?: string
}

/** One choice. Without a label, give it an aria-label. */
export function Radio({ label, description, className, disabled, ...rest }: RadioProps) {
  return (
    <Field disabled={disabled} className={cn("relative flex items-start gap-3 has-data-[disabled]:opacity-50", className)}>
      <SdkRadio
        {...rest}
        disabled={disabled}
        className={cn(
          "relative mt-0.5 grid size-5 shrink-0 cursor-pointer place-items-center rounded-full border border-(--field-border) bg-(--field) outline-none after:absolute after:-inset-2",
          "transition-[background-color,border-color,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:not-data-[disabled]:scale-95 motion-reduce:transition-none",
          "data-[checked]:border-primary data-[checked]:bg-primary",
          "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[disabled]:cursor-not-allowed",
        )}
        render={(props, state) => (
          <button {...props}>
            <Dot on={state.checked} />
          </button>
        )}
      />
      {(label || description) && (
        <div className="flex min-w-0 flex-col gap-1">
          {label && <FieldLabel className={LABEL}>{label}</FieldLabel>}
          {description && <FieldDescription className={cn(MESSAGE, "text-muted-foreground")}>{description}</FieldDescription>}
        </div>
      )}
    </Field>
  )
}
