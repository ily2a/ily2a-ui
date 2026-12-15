"use client"

import {
  Select as SdkSelect,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  type SelectProps as SdkSelectProps,
} from "@ui-sdk/react/select"
import { motion, useReducedMotion } from "motion/react"
import { useState } from "react"
import { FIELD_CONTROL, FloatingField, type FieldShared } from "@/components/ily2a/input"
import { cn } from "@/lib/utils"

const EASE_OUT = [0.23, 1, 0.32, 1] as const

export type SelectOption = string | { value: string; label: string; disabled?: boolean }
export type SelectEntry =
  | SelectOption
  | { type: "separator" }
  | { type: "group"; label: string; items: SelectOption[] }

export type SelectProps<Multiple extends boolean | undefined = false> = Omit<
  SdkSelectProps<string, Multiple>,
  "items" | "emptyItems" | "children" | "itemToValue" | "itemToLabel" | "isItemEqualToValue"
> &
  FieldShared & {
    /** The options: strings, or { value, label, disabled }, with { type: "group" } and { type: "separator" } between them. */
    items: SelectEntry[]
  }

const isFilled = (value: unknown) => (Array.isArray(value) ? value.length > 0 : value != null)

// Hugeicons tick-02, a third bigger about its centre. It draws on when its option is picked.
function Tick({ on }: { on: boolean }) {
  const reduced = useReducedMotion()
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-auto size-4 shrink-0 text-primary" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round">
      <motion.path
        d="M2.667 14.667L7.333 19.333L21.333 4.667"
        initial={false}
        animate={{ pathLength: on || reduced ? 1 : 0, pathSpacing: 1, opacity: on ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : { pathLength: { duration: 0.32, ease: EASE_OUT }, opacity: { duration: 0 } }}
      />
    </svg>
  )
}

function Option({ option }: { option: SelectOption }) {
  const { value, label, disabled } = typeof option === "string" ? { value: option, label: option, disabled: false } : option
  return (
    <SelectItem
      value={value}
      label={label}
      disabled={disabled}
      className="flex min-h-10 cursor-default items-center gap-3 rounded-md px-2.5 py-2 text-base leading-[1.4] text-foreground outline-none select-none data-[disabled]:opacity-50 data-highlighted:bg-(--item-highlight)"
    >
      {(state) => (
        <>
          <span className="min-w-0">{label}</span>
          <Tick on={state.selected} />
        </>
      )}
    </SelectItem>
  )
}

const keyOf = (option: SelectOption) => (typeof option === "string" ? option : option.value)

export function Select<Multiple extends boolean | undefined = false>({
  label,
  description,
  error,
  className,
  items,
  disabled,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  value,
  defaultValue,
  onValueChange,
  ...rest
}: SelectProps<Multiple>) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const open = openProp ?? ownOpen
  const [picked, setPicked] = useState(() => isFilled(defaultValue))
  const options = {
    ...rest,
    items,
    disabled,
    open,
    onOpenChange: (next, details) => {
      onOpenChange?.(next, details)
      if (!details.canceled) setOwnOpen(next)
    },
    value,
    defaultValue,
    onValueChange: (next: never, details: { canceled: boolean }) => {
      ;(onValueChange as ((value: never, details: { canceled: boolean }) => void) | undefined)?.(next, details)
      if (!details.canceled) setPicked(isFilled(next))
    },
  } as SdkSelectProps<string, Multiple>

  return (
    <FloatingField
      label={label}
      description={description}
      error={error}
      className={className}
      disabled={disabled}
      filled={value === undefined ? picked : isFilled(value)}
      active={open}
      box={(box, decoration) => (
        <div {...box}>
          <SdkSelect<string, Multiple> {...options}>
            <SelectTrigger className={cn(FIELD_CONTROL, "group flex cursor-default items-center justify-between gap-3 text-left")}>
              {/* The label is the resting placeholder. Yours shows once the label has moved out of its way. */}
              <SelectValue className="min-h-6 min-w-0 truncate data-placeholder:text-muted-foreground data-placeholder:opacity-0 group-focus:data-placeholder:opacity-100 group-data-[open]:data-placeholder:opacity-100" />
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-[open]:rotate-180 motion-reduce:transition-none"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
              </svg>
            </SelectTrigger>
            <SelectContent
              sideOffset={6}
              className={cn(
                "z-50 max-h-(--available-height) w-(--anchor-width) overflow-y-auto overscroll-contain rounded-lg border border-(--field-border) bg-popover p-1 text-popover-foreground shadow-[0_8px_32px_var(--shadow-deep)] outline-none",
                // It unrolls from the field's edge. The negative inset leaves room for the shadow.
                "transition-[clip-path,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [clip-path:inset(-40px)] data-ending-style:duration-150",
                "data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-opacity",
                "motion-safe:data-[side=bottom]:data-ending-style:[clip-path:inset(0_0_100%_0)] motion-safe:data-[side=bottom]:data-starting-style:[clip-path:inset(0_0_100%_0)]",
                "motion-safe:data-[side=top]:data-ending-style:[clip-path:inset(100%_0_0_0)] motion-safe:data-[side=top]:data-starting-style:[clip-path:inset(100%_0_0_0)]",
              )}
            >
              {items.map((entry, index) => {
                if (typeof entry === "string" || !("type" in entry)) return <Option key={keyOf(entry)} option={entry} />
                if (entry.type === "separator") {
                  // eslint-disable-next-line react/no-array-index-key -- a separator has nothing else to go by
                  return <SelectSeparator key={`separator-${index}`} className="mx-2.5 my-1 h-px bg-(--glass-border)" />
                }
                return (
                  <SelectGroup key={entry.label}>
                    <SelectGroupLabel className="px-2.5 pt-2 pb-1 text-xs leading-normal font-medium text-muted-foreground">{entry.label}</SelectGroupLabel>
                    {entry.items.map((option) => <Option key={keyOf(option)} option={option} />)}
                  </SelectGroup>
                )
              })}
            </SelectContent>
          </SdkSelect>
          {decoration}
        </div>
      )}
    />
  )
}
