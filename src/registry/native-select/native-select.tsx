"use client"

import { useFieldControl } from "@ui-sdk/react/field"
import { Children, isValidElement, useEffect, useId, useState, type ComponentProps, type ReactNode } from "react"
import { FIELD_CONTROL, FloatingField, type FieldShared } from "@/components/ily2a/input"
import { cn } from "@/lib/utils"

export type NativeSelectProps = Omit<ComponentProps<"select">, "className" | "style" | "multiple" | "size"> &
  FieldShared & {
    /** The options: <option> and <optgroup>, as in any select. Start with <option value="" /> to leave the label in the field until something is picked. */
    children: ReactNode
  }

function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => (typeof child === "string" || typeof child === "number" ? String(child) : ""))
    .join("")
}

// What an uncontrolled select starts on, so the server already puts the label in the right place.
function firstValue(children: ReactNode): string | undefined {
  for (const child of Children.toArray(children)) {
    if (!isValidElement<{ value?: unknown; children?: ReactNode }>(child)) continue
    if (child.type === "optgroup") {
      const inside = firstValue(child.props.children)
      if (inside !== undefined) return inside
    } else if (child.type === "option") {
      return child.props.value === undefined ? textOf(child.props.children) : String(child.props.value)
    }
  }
  return undefined
}

function Control({ onFocused, onFilled, ...props }: ComponentProps<"select"> & { onFocused: (on: boolean) => void; onFilled: (on: boolean) => void }) {
  const field = useFieldControl()
  const ownId = useId()

  const select: ComponentProps<"select"> & { "data-slot": string } = {
    name: field?.name,
    ...props,
    "data-slot": "native-select",
    onFocus: (event) => {
      onFocused(true)
      props.onFocus?.(event)
    },
    onBlur: (event) => {
      onFocused(false)
      props.onBlur?.(event)
    },
    onChange: (event) => {
      onFilled(event.target.value !== "")
      props.onChange?.(event)
    },
  }
  const merged = field ? (field.props(select) as ComponentProps<"select">) : select
  const id = merged.id ?? ownId

  // A form reset puts the first pick back without a change event.
  useEffect(() => {
    const control = document.getElementById(id)
    const form = control instanceof HTMLSelectElement ? control.form : null
    if (!form) return
    const reset = () => setTimeout(() => control instanceof HTMLSelectElement && onFilled(control.value !== ""))
    form.addEventListener("reset", reset)
    return () => form.removeEventListener("reset", reset)
  }, [id, onFilled])

  return <select {...merged} id={id} />
}

/** The browser's own select in the Input's field: the phone's picker on a phone. For a list in your theme, use the Select. */
export function NativeSelect({ label, description, error, className, disabled, value, defaultValue, children, ...rest }: NativeSelectProps) {
  const [focused, setFocused] = useState(false)
  const [picked, setPicked] = useState(() => {
    const start = defaultValue ?? firstValue(children)
    return start !== undefined && String(start) !== ""
  })
  const filled = value === undefined ? picked : String(value) !== ""

  return (
    <FloatingField
      label={label}
      description={description}
      error={error}
      className={className}
      disabled={disabled}
      filled={filled}
      active={focused}
      box={(box, decoration) => (
        <div {...box}>
          <Control
            {...rest}
            disabled={disabled}
            value={value}
            defaultValue={defaultValue}
            onFocused={setFocused}
            onFilled={setPicked}
            className={cn(
              FIELD_CONTROL,
              "cursor-pointer appearance-none pr-11 disabled:cursor-not-allowed",
              // The list is the browser's, and some take its colours from here.
              "[&_optgroup]:bg-popover [&_optgroup]:text-muted-foreground [&_option]:bg-popover [&_option]:text-popover-foreground",
            )}
          >
            {children}
          </Control>
          {/* Hugeicons arrow-down-01. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-muted-foreground"
          >
            <path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
          </svg>
          {decoration}
        </div>
      )}
    />
  )
}
