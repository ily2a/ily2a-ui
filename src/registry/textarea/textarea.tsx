"use client"

import { InputGroup } from "@ui-sdk/react/input"
import { Textarea as SdkTextarea } from "@ui-sdk/react/textarea"
import { useState, type ComponentProps } from "react"
import { FIELD_CONTROL, FloatingField, type FieldShared } from "@/components/ily2a/input"
import { cn } from "@/lib/utils"

// The middle of the first line: 12px of space above it and half its 24px.
const FIRST_LINE = 24

export type TextareaProps = Omit<ComponentProps<typeof SdkTextarea>, "className" | "style" | "render"> & FieldShared

export function Textarea({
  label,
  description,
  error,
  className,
  disabled,
  value,
  defaultValue,
  onValueChange,
  rows = 4,
  autoResize = true,
  ...rest
}: TextareaProps) {
  const [typed, setTyped] = useState(() => Boolean(defaultValue))
  return (
    <FloatingField
      label={label}
      description={description}
      error={error}
      className={className}
      disabled={disabled}
      filled={value === undefined ? typed : value !== ""}
      labelTop={FIRST_LINE}
      box={(box, decoration) => (
        <InputGroup {...box}>
          <SdkTextarea
            {...rest}
            rows={rows}
            autoResize={autoResize}
            disabled={disabled}
            value={value}
            defaultValue={defaultValue}
            onValueChange={(next, details) => {
              setTyped(next !== "")
              onValueChange?.(next, details)
            }}
            className={cn(
              FIELD_CONTROL,
              // See-through borders stand in for the space above and below: text scrolls out of sight under
              // them, so it never runs into the floated label.
              "max-h-80 min-h-30 resize-none border-y-[12px] border-transparent py-0",
            )}
          />
          {decoration}
        </InputGroup>
      )}
    />
  )
}
