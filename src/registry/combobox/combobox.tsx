"use client"

import {
  Combobox as SdkCombobox,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemText,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  type ComboboxProps as SdkComboboxProps,
} from "@ui-sdk/react/combobox"
import { motion, useReducedMotion } from "motion/react"
import { useState, type ReactNode } from "react"
import { FIELD_CONTROL, FloatingField, type FieldShared } from "@/components/ily2a/input"
import { cn } from "@/lib/utils"

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const ICON = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const
// No box: a 24px button that takes no more room than its icon, with a 44px tap area around it.
const ICON_BUTTON = "relative cursor-pointer rounded-sm text-muted-foreground outline-none after:absolute after:-inset-2.5 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground"

export type ComboboxOption = string | { value: string; label: string; disabled?: boolean; keywords?: string[] }
export type ComboboxEntry =
  | ComboboxOption
  | { type: "separator" }
  | { type: "group"; label: string; items: ComboboxOption[] }

// UI SDK's props are a union of one and many; this one picks one.
type OneOnly = Extract<SdkComboboxProps<string>, { multiple?: false }>

export type ComboboxProps = Omit<
  OneOnly,
  "items" | "emptyItems" | "children" | "multiple" | "itemToValue" | "itemToLabel" | "isItemEqualToValue" | "presentation"
> &
  FieldShared & {
    /** The options: strings, or { value, label, disabled, keywords }, with { type: "group" } and { type: "separator" } between them. */
    items: ComboboxEntry[]
    /** Shown once the label has moved out of its way. */
    placeholder?: string
    /** Shown when nothing matches. */
    empty?: ReactNode
    /** Names the button that empties the field. */
    clearLabel?: string
    /** Names the arrow that opens the list. */
    openLabel?: string
  }

const valueOf = (option: ComboboxOption) => (typeof option === "string" ? option : option.value)
const labelOf = (option: ComboboxOption) => (typeof option === "string" ? option : option.label)

function optionsIn(items: ComboboxEntry[]): ComboboxOption[] {
  return items.flatMap((entry) => {
    if (typeof entry === "string" || !("type" in entry)) return [entry]
    return entry.type === "group" ? entry.items : []
  })
}

// Hugeicons tick-02, a third bigger about its centre. It draws on when its option is picked.
function Tick({ on }: { on: boolean }) {
  const reduced = useReducedMotion()
  return (
    <svg {...ICON} aria-hidden="true" className="ml-auto size-4 shrink-0 text-primary" strokeWidth={2.25}>
      <motion.path
        d="M2.667 14.667L7.333 19.333L21.333 4.667"
        initial={false}
        animate={{ pathLength: on || reduced ? 1 : 0, pathSpacing: 1, opacity: on ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : { pathLength: { duration: 0.32, ease: EASE_OUT }, opacity: { duration: 0 } }}
      />
    </svg>
  )
}

function Option({ option }: { option: ComboboxOption }) {
  const { disabled, keywords } = typeof option === "string" ? {} : option
  return (
    <ComboboxItem
      value={valueOf(option)}
      label={labelOf(option)}
      disabled={disabled}
      keywords={keywords}
      className="flex min-h-10 cursor-default items-center gap-3 rounded-md px-2.5 py-2 text-base leading-[1.4] text-foreground outline-none select-none data-[disabled]:opacity-50 data-highlighted:bg-(--item-highlight) data-highlighted:outline-hidden data-highlighted:forced-colors:-outline-offset-2"
    >
      {(state) => (
        <>
          <ComboboxItemText className="min-w-0 [&_mark]:bg-transparent [&_mark]:font-bold [&_mark]:text-primary" />
          <Tick on={state.selected} />
        </>
      )}
    </ComboboxItem>
  )
}

/** The Select's field and list, with typing to narrow it. */
export function Combobox({
  label,
  description,
  error,
  className,
  items,
  placeholder,
  empty = "Nothing matches.",
  clearLabel = "Clear",
  openLabel = "Show the options",
  disabled,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  value,
  defaultValue,
  defaultQuery,
  onQueryChange,
  autoHighlight = true,
  ...rest
}: ComboboxProps) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const open = openProp ?? ownOpen
  const [hasText, setHasText] = useState(() => Boolean(defaultQuery || (value ?? defaultValue)))
  // A value you change from outside changes the text too, without a query event.
  const [lastValue, setLastValue] = useState(value)
  if (value !== lastValue) {
    setLastValue(value)
    setHasText(Boolean(value))
  }
  const options = optionsIn(items)

  return (
    <FloatingField
      label={label}
      description={description}
      error={error}
      className={className}
      disabled={disabled}
      filled={hasText}
      active={open}
      box={(box, decoration) => (
        <div {...box}>
          <SdkCombobox<string>
            {...rest}
            autoHighlight={autoHighlight}
            disabled={disabled}
            value={value}
            defaultValue={defaultValue}
            defaultQuery={defaultQuery}
            itemToLabel={(picked) => {
              const option = options.find((each) => valueOf(each) === picked)
              return option === undefined ? picked : labelOf(option)
            }}
            open={open}
            onOpenChange={(next, details) => {
              onOpenChange?.(next, details)
              if (!details.canceled) setOwnOpen(next)
            }}
            onQueryChange={(next, details) => {
              onQueryChange?.(next, details)
              if (!details.canceled) setHasText(next !== "")
            }}
          >
            <ComboboxInput placeholder={placeholder} className={cn(FIELD_CONTROL, "pr-11")} />
            {/* One button at a time: the arrow, or the cross once there's something to clear. */}
            <div className="group absolute inset-y-0 right-3 flex items-center">
              <ComboboxClear aria-label={clearLabel} className={cn(ICON_BUTTON, "peer -m-0.75 p-0.75")}>
                <svg {...ICON} aria-hidden="true" className="size-4.5">
                  <path d="M19 5L5 19M5 5L19 19" />
                </svg>
              </ComboboxClear>
              <ComboboxTrigger aria-label={openLabel} className={cn(ICON_BUTTON, "group/arrow -m-0.5 p-0.5 peer-data-[slot=combobox-clear]:hidden")}>
                {/* Its own button's state: a dialog or a panel around the field is open too, and says so the same way. */}
                <svg
                  {...ICON}
                  aria-hidden="true"
                  className="size-5 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-[open]/arrow:rotate-180 motion-reduce:transition-none"
                >
                  <path d="M5.99977 9.00005L11.9998 15L17.9998 9" />
                </svg>
              </ComboboxTrigger>
            </div>
            <ComboboxContent
              sideOffset={6}
              className={cn(
                "z-50 max-h-[min(20rem,var(--available-height))] w-(--anchor-width) overflow-y-auto overscroll-contain rounded-lg border border-(--field-border) bg-popover p-1 text-popover-foreground shadow-[0_8px_32px_var(--shadow-deep)] outline-none",
                // It unrolls from the field's edge. The negative inset leaves room for the shadow.
                "transition-[clip-path,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [clip-path:inset(-40px)] data-ending-style:duration-150",
                "data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-opacity",
                "motion-safe:data-[side=bottom]:data-ending-style:[clip-path:inset(0_0_100%_0)] motion-safe:data-[side=bottom]:data-starting-style:[clip-path:inset(0_0_100%_0)]",
                "motion-safe:data-[side=top]:data-ending-style:[clip-path:inset(100%_0_0_0)] motion-safe:data-[side=top]:data-starting-style:[clip-path:inset(100%_0_0_0)]",
              )}
            >
              <ComboboxEmpty className="text-sm leading-normal text-muted-foreground data-empty:px-2.5 data-empty:py-2">{empty}</ComboboxEmpty>
              <ComboboxList>
                {items.map((entry, index) => {
                  if (typeof entry === "string" || !("type" in entry)) return <Option key={valueOf(entry)} option={entry} />
                  if (entry.type === "separator") {
                    return <ComboboxSeparator key={`separator-${index}`} className="mx-2.5 my-1 h-px bg-(--glass-border)" />
                  }
                  return (
                    <ComboboxGroup key={entry.label}>
                      <ComboboxGroupLabel className="px-2.5 pt-2 pb-1 text-xs leading-normal font-medium text-muted-foreground">{entry.label}</ComboboxGroupLabel>
                      {entry.items.map((option) => <Option key={valueOf(option)} option={option} />)}
                    </ComboboxGroup>
                  )
                })}
              </ComboboxList>
            </ComboboxContent>
          </SdkCombobox>
          {decoration}
        </div>
      )}
    />
  )
}
