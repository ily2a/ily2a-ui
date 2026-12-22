"use client"

import {
  DatePicker as SdkDatePicker,
  DatePickerContent,
  DatePickerHint,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
} from "@ui-sdk/react/date-picker"
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode, type RefObject } from "react"
import { CalendarMonths, useToday, type CalendarMonthsProps } from "@/components/ily2a/calendar"
import { FIELD_CONTROL, FloatingField, InputButton, type FieldShared } from "@/components/ily2a/input"
import { cn } from "@/lib/utils"

type SdkProps = ComponentProps<typeof SdkDatePicker>
type Change = Parameters<NonNullable<SdkProps["onValueChange"]>>[1]

type Shared<Value> = Omit<
  SdkProps,
  "className" | "children" | "render" | "style" | "mode" | "value" | "defaultValue" | "onValueChange" | "presentation"
> &
  Omit<CalendarMonthsProps, "mode" | "months"> & {
    /** The date, like "2027-01-31", or null. */
    value?: Value | null
    defaultValue?: Value | null
    onValueChange?: (value: Value | null, details: Change) => void
    /** Dates to pick in one press, under the calendar. */
    presets?: { label: string; value: Value }[]
    /** Names the calendar's button. Without it: "Choose date", with the date picked. */
    buttonLabel?: string
    /** Names the open calendar. */
    calendarLabel?: string
  }

// Hugeicons calendar-03.
function CalendarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 2V6M8 2V6" />
      <path d="M13 4H11C7.22876 4 5.34315 4 4.17157 5.17157C3 6.34315 3 8.22876 3 12V14C3 17.7712 3 19.6569 4.17157 20.8284C5.34315 22 7.22876 22 11 22H13C16.7712 22 18.6569 22 19.8284 20.8284C21 19.6569 21 17.7712 21 14V12C21 8.22876 21 6.34315 19.8284 5.17157C18.6569 4 16.7712 4 13 4Z" />
      <path d="M3 10H21" />
      <path d="M12.1258 14H12.0008M12.1258 18H12.0008M7.625 14H7.5M7.625 18H7.5M16.625 14H16.5M12.2508 14C12.2508 14.1381 12.1389 14.25 12.0008 14.25C11.8628 14.25 11.7508 14.1381 11.7508 14C11.7508 13.8619 11.8628 13.75 12.0008 13.75C12.1389 13.75 12.2508 13.8619 12.2508 14ZM12.2508 18C12.2508 18.1381 12.1389 18.25 12.0008 18.25C11.8628 18.25 11.7508 18.1381 11.7508 18C11.7508 17.8619 11.8628 17.75 12.0008 17.75C12.1389 17.75 12.2508 17.8619 12.2508 18ZM7.75 14C7.75 14.1381 7.63807 14.25 7.5 14.25C7.36193 14.25 7.25 14.1381 7.25 14C7.25 13.8619 7.36193 13.75 7.5 13.75C7.63807 13.75 7.75 13.8619 7.75 14ZM7.75 18C7.75 18.1381 7.63807 18.25 7.5 18.25C7.36193 18.25 7.25 18.1381 7.25 18C7.25 17.8619 7.36193 17.75 7.5 17.75C7.63807 17.75 7.75 17.8619 7.75 18ZM16.75 14C16.75 14.1381 16.6381 14.25 16.5 14.25C16.3619 14.25 16.25 14.1381 16.25 14C16.25 13.8619 16.3619 13.75 16.5 13.75C16.6381 13.75 16.75 13.8619 16.75 14Z" />
    </svg>
  )
}

// Stands in for today until the browser says. Opening the calendar reads the real one, and it only opens there.
const UNKNOWN_DAY = "2000-01-01"

// Hands what only the picker's parts can read to the field around them.
function Sync<T>({ value, onChange }: { value: T; onChange: (value: T) => void }) {
  useEffect(() => onChange(value), [value, onChange])
  return null
}

/** The format to type, like DD/MM/YYYY: heard with the field, and shown in it while it's focused and empty. */
function Format({ onChange }: { onChange: (format: string) => void }) {
  return (
    <DatePickerHint className="sr-only">
      {(hint) => (
        <>
          {hint.placeholder}
          <Sync value={hint.placeholder} onChange={onChange} />
        </>
      )}
    </DatePickerHint>
  )
}

// The picker writes its inputs' text itself, so what they hold is read back once something changed.
function useHasText(ref: RefObject<HTMLInputElement | null>, initial: boolean, ...changes: unknown[]) {
  const [hasText, setHasText] = useState(initial)
  const read = () => setHasText(Boolean(ref.current?.value))
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the changes are what to read after
  useEffect(read, changes)
  return [hasText, read] as const
}

function OpenButton({ label }: { label?: string }) {
  return (
    <div className="absolute inset-y-0 right-3 flex items-center">
      <DatePickerTrigger {...(label ? { "aria-label": label } : {})} render={<InputButton />}>
        <CalendarIcon />
      </DatePickerTrigger>
    </div>
  )
}

function Popup({ anchor, label, presets, months = 1, ...calendar }: CalendarMonthsProps & {
  anchor: HTMLElement | null
  label?: string
  presets?: { label: string; value: string | [string, string] }[]
}) {
  return (
    <DatePickerContent
      anchor={anchor}
      sideOffset={6}
      {...(label ? { "aria-label": label } : {})}
      className={cn(
        "z-50 max-h-(--available-height) w-80 max-w-(--available-width) overflow-y-auto overscroll-contain rounded-xl border border-(--glass-border) bg-popover p-3 text-popover-foreground shadow-[0_8px_32px_var(--shadow-deep)] outline-none",
        months > 1 && "w-fit",
        // It grows out of its field, like the Popover.
        "origin-(--transform-origin) transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-97 data-starting-style:opacity-0",
        "motion-reduce:transition-opacity motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100",
      )}
    >
      <CalendarMonths {...calendar} months={months} />
      {presets && presets.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2 border-t border-(--glass-border) pt-3">
          {presets.map((preset) => (
            <DatePickerPreset
              key={preset.label}
              value={preset.value}
              className={cn(
                "h-9 cursor-pointer rounded-lg border border-(--glass-border) bg-(--glass-bg) px-3 text-sm leading-[1.4] font-medium text-muted-foreground select-none",
                "transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring motion-reduce:transition-none",
                "aria-pressed:border-primary aria-pressed:text-foreground disabled:cursor-not-allowed disabled:opacity-50 [@media(any-hover:hover)_and_(any-pointer:fine)]:enabled:hover:text-foreground",
                "forced-colors:aria-pressed:forced-color-adjust-none forced-colors:aria-pressed:bg-[Highlight] forced-colors:aria-pressed:text-[HighlightText]! forced-colors:aria-pressed:outline-[CanvasText]",
              )}
            >
              {preset.label}
            </DatePickerPreset>
          ))}
        </div>
      )}
    </DatePickerContent>
  )
}

export type DatePickerProps = Omit<Shared<string>, "startName" | "endName" | "minDays" | "maxDays" | "allowUnavailable"> & FieldShared

/** A field to type a date in, with a calendar to pick it from. */
export function DatePicker({
  label,
  description,
  error,
  className,
  presets,
  buttonLabel,
  calendarLabel,
  selects,
  previousLabel,
  nextLabel,
  months,
  fixedWeeks = true,
  disabled,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onValueChange,
  ...rest
}: DatePickerProps) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const today = useToday(rest.timeZone)
  const open = (openProp ?? ownOpen) && today !== null
  const input = useRef<HTMLInputElement>(null)
  const [box, setBox] = useState<HTMLElement | null>(null)
  const [format, setFormat] = useState<string>()
  const [picked, setPicked] = useState<unknown>(rest.value ?? rest.defaultValue ?? null)
  const [wrong, setWrong] = useState(false)
  const [hasText, readText] = useHasText(input, picked != null, picked, rest.value, open)

  return (
    <FloatingField
      label={label}
      description={description}
      error={error}
      invalid={wrong}
      className={className}
      disabled={disabled}
      filled={hasText}
      active={open}
      box={(field, decoration) => (
        <SdkDatePicker
          {...rest}
          mode="single"
          today={rest.today ?? today ?? UNKNOWN_DAY}
          months={months}
          fixedWeeks={fixedWeeks}
          disabled={disabled}
          open={open}
          onOpenChange={(next, details) => {
            onOpenChange?.(next, details)
            if (!details.canceled) setOwnOpen(next)
          }}
          onValueChange={(next, details) => onValueChange?.(next as string | null, details)}
        >
          {(picker) => (
            <div {...field}>
              <div ref={setBox}>
                <DatePickerInput ref={input} placeholder={format} onInput={readText} className={cn(FIELD_CONTROL, "pr-11 tabular-nums")} />
              </div>
              <OpenButton label={buttonLabel} />
              {decoration}
              <Format onChange={setFormat} />
              <Sync value={picker.value as unknown} onChange={setPicked} />
              <Sync value={picker.invalid} onChange={setWrong} />
              <Popup anchor={box} label={calendarLabel} presets={presets} months={months} selects={selects} previousLabel={previousLabel} nextLabel={nextLabel} />
            </div>
          )}
        </SdkDatePicker>
      )}
    />
  )
}

export type DateRangePickerProps = Shared<[string, string]> & {
  /** The floating label of the first field, like "Check in". */
  startLabel: ReactNode
  /** The floating label of the second, like "Check out". */
  endLabel: ReactNode
  description?: ReactNode
  /** Your own error, like one from the server: both fields show as invalid while it's set. */
  error?: ReactNode
  /** Said when what's typed isn't a date, or the dates are the wrong way round. */
  invalidLabel?: ReactNode
  className?: string
}

type EndProps = {
  end?: boolean
  label: ReactNode
  invalid: boolean
  disabled?: boolean
  open: boolean
  format?: string
  value: unknown
  children?: ReactNode
}

function End({ end = false, label, invalid, disabled, open, format, value, children }: EndProps) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [wrong, setWrong] = useState(false)
  const [hasText, readText] = useHasText(input, value != null, value, open)
  return (
    <FloatingField
      // The picker ties only the first field to its label, so both are tied here.
      label={<span id={id}>{label}</span>}
      invalid={invalid || wrong}
      disabled={disabled}
      filled={hasText}
      active={open}
      className="min-w-0"
      box={(field, decoration) => (
        <div {...field}>
          <DatePickerInput
            ref={input}
            end={end}
            aria-labelledby={id}
            placeholder={format}
            onInput={readText}
            className={cn(FIELD_CONTROL, "tabular-nums", children != null && "pr-11")}
            render={(props, state) => (
              <>
                <input {...props} />
                <Sync value={state.invalid} onChange={setWrong} />
              </>
            )}
          />
          {children}
          {decoration}
        </div>
      )}
    />
  )
}

/** Two fields and one calendar, for a start and an end. */
export function DateRangePicker({
  startLabel,
  endLabel,
  description,
  error,
  invalidLabel = "Enter two dates, the earlier one first.",
  className,
  presets,
  buttonLabel,
  calendarLabel,
  selects,
  previousLabel,
  nextLabel,
  months,
  fixedWeeks = true,
  disabled,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onValueChange,
  ...rest
}: DateRangePickerProps) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const today = useToday(rest.timeZone)
  const open = (openProp ?? ownOpen) && today !== null
  const [row, setRow] = useState<HTMLElement | null>(null)
  const [format, setFormat] = useState<string>()
  const messages = useId()
  const shared = { invalid: Boolean(error), disabled, open, format }

  return (
    <SdkDatePicker
      {...rest}
      mode="range"
      today={rest.today ?? today ?? UNKNOWN_DAY}
      months={months}
      fixedWeeks={fixedWeeks}
      disabled={disabled}
      open={open}
      onOpenChange={(next, details) => {
        onOpenChange?.(next, details)
        if (!details.canceled) setOwnOpen(next)
      }}
      onValueChange={(next, details) => onValueChange?.(next as [string, string] | null, details)}
      role="group"
      aria-describedby={messages}
      className={cn("@container flex w-full flex-col gap-2", className)}
    >
      {(picker) => {
        const message = error || (picker.invalid ? invalidLabel : null)
        return (
          <>
            <div ref={setRow} className="grid gap-4 @3xs:grid-cols-2">
              <End {...shared} label={startLabel} value={picker.value} />
              <End {...shared} end label={endLabel} value={picker.value}>
                <OpenButton label={buttonLabel} />
              </End>
            </div>
            <Format onChange={setFormat} />
            <div id={messages} className="flex flex-col gap-2 text-xs leading-normal">
              {description && <p className="text-muted-foreground">{description}</p>}
              <div aria-live="polite" className="empty:-mt-2">
                {message && <p className="text-destructive">{message}</p>}
              </div>
            </div>
            <Popup mode="range" anchor={row} label={calendarLabel} presets={presets} months={months} selects={selects} previousLabel={previousLabel} nextLabel={nextLabel} />
          </>
        )
      }}
    </SdkDatePicker>
  )
}
