"use client"

import {
  Autocomplete as SdkAutocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteItemText,
  AutocompleteList,
  AutocompleteSeparator,
} from "@ui-sdk/react/autocomplete"
import { useState, type ComponentProps, type ReactNode } from "react"
import { FIELD_CONTROL, FloatingField, type FieldShared } from "@/components/ily2a/input"
import { cn } from "@/lib/utils"

const ICON = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const

export type AutocompleteOption = string | { value: string; label?: string; disabled?: boolean; keywords?: string[] }
export type AutocompleteEntry =
  | AutocompleteOption
  | { type: "separator" }
  | { type: "group"; label: string; items: AutocompleteOption[] }

export type AutocompleteProps = Omit<
  ComponentProps<typeof SdkAutocomplete>,
  "items" | "emptyItems" | "children" | "presentation" | "className" | "style" | "render"
> &
  FieldShared & {
    /** The suggestions: strings, or { value, label, disabled, keywords }, with { type: "group" } and { type: "separator" } between them. */
    items: AutocompleteEntry[]
    /** Shown once the label has moved out of its way. */
    placeholder?: string
    /** Shown when no suggestion matches. Whatever was typed still counts. */
    empty?: ReactNode
    /** Names the button that empties the field. */
    clearLabel?: string
  }

const valueOf = (option: AutocompleteOption) => (typeof option === "string" ? option : option.value)

function Option({ option }: { option: AutocompleteOption }) {
  const { label, disabled, keywords } = typeof option === "string" ? {} : option
  return (
    <AutocompleteItem
      value={valueOf(option)}
      label={label}
      disabled={disabled}
      keywords={keywords}
      className="flex min-h-10 cursor-default items-center gap-3 rounded-md px-2.5 py-2 text-base leading-[1.4] text-foreground outline-none select-none data-[disabled]:opacity-50 data-highlighted:bg-(--item-highlight) data-highlighted:outline-hidden data-highlighted:forced-colors:-outline-offset-2"
    >
      <AutocompleteItemText className="min-w-0 [&_mark]:bg-transparent [&_mark]:font-bold [&_mark]:text-primary" />
    </AutocompleteItem>
  )
}

/** A text field that suggests as you type. Picking a suggestion fills it in, and anything typed counts too. */
export function Autocomplete({
  label,
  description,
  error,
  className,
  items,
  placeholder,
  empty = "No suggestions.",
  clearLabel = "Clear",
  disabled,
  value,
  defaultValue,
  onValueChange,
  ...rest
}: AutocompleteProps) {
  const [typed, setTyped] = useState(() => Boolean(defaultValue))
  const filled = value === undefined ? typed : value !== ""

  return (
    <FloatingField
      label={label}
      description={description}
      error={error}
      className={className}
      disabled={disabled}
      filled={filled}
      box={(box, decoration) => (
        <div {...box}>
          <SdkAutocomplete
            {...rest}
            disabled={disabled}
            value={value}
            defaultValue={defaultValue}
            onValueChange={(next, details) => {
              onValueChange?.(next, details)
              if (!details.canceled) setTyped(next !== "")
            }}
          >
            <AutocompleteInput placeholder={placeholder} className={cn(FIELD_CONTROL, "pr-11")} />
            <div className="absolute inset-y-0 right-3 flex items-center">
              {/* No box: a 24px button that takes no more room than its icon, with a 44px tap area around it. */}
              <AutocompleteClear
                aria-label={clearLabel}
                className="relative -m-0.75 cursor-pointer rounded-sm p-0.75 text-muted-foreground outline-none after:absolute after:-inset-2.5 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                <svg {...ICON} aria-hidden="true" className="size-4.5">
                  <path d="M19 5L5 19M5 5L19 19" />
                </svg>
              </AutocompleteClear>
            </div>
            <AutocompleteContent
              sideOffset={6}
              className={cn(
                "z-50 max-h-[min(20rem,var(--available-height))] w-(--anchor-width) overflow-y-auto overscroll-contain rounded-lg border border-(--field-border) bg-popover p-1 text-popover-foreground shadow-[0_8px_32px_var(--shadow-deep)] outline-none",
                // It unrolls from the field's edge, like the Select's. The negative inset leaves room for the shadow.
                "transition-[clip-path,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [clip-path:inset(-40px)] data-ending-style:duration-150",
                "data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-opacity",
                "motion-safe:data-[side=bottom]:data-ending-style:[clip-path:inset(0_0_100%_0)] motion-safe:data-[side=bottom]:data-starting-style:[clip-path:inset(0_0_100%_0)]",
                "motion-safe:data-[side=top]:data-ending-style:[clip-path:inset(100%_0_0_0)] motion-safe:data-[side=top]:data-starting-style:[clip-path:inset(100%_0_0_0)]",
              )}
            >
              <AutocompleteEmpty className="text-sm leading-normal text-muted-foreground data-empty:px-2.5 data-empty:py-2">
                {/* As a function, it's always drawn: it says so only while nothing matches. */}
                {(state) => (state.empty && !state.loading ? empty : null)}
              </AutocompleteEmpty>
              <AutocompleteList>
                {items.map((entry, index) => {
                  if (typeof entry === "string" || !("type" in entry)) return <Option key={valueOf(entry)} option={entry} />
                  if (entry.type === "separator") {
                    return <AutocompleteSeparator key={`separator-${index}`} className="mx-2.5 my-1 h-px bg-(--glass-border)" />
                  }
                  return (
                    <AutocompleteGroup key={entry.label}>
                      <AutocompleteGroupLabel className="px-2.5 pt-2 pb-1 text-xs leading-normal font-medium text-muted-foreground">{entry.label}</AutocompleteGroupLabel>
                      {entry.items.map((option) => <Option key={valueOf(option)} option={option} />)}
                    </AutocompleteGroup>
                  )
                })}
              </AutocompleteList>
            </AutocompleteContent>
          </SdkAutocomplete>
          {decoration}
        </div>
      )}
    />
  )
}
