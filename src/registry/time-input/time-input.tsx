"use client"

import {
  createTimeInputController,
  TimeInput as SdkTimeInput,
  TimeInputSegment,
  type TimeInputState,
} from "@ui-sdk/react/time-input"
import { useEffect, useRef, useState, type ComponentProps } from "react"
import { FloatingField, type FieldShared } from "@/components/ily2a/input"

const BOX = [
  "group/time flex w-full cursor-text items-center rounded-lg bg-(--field) px-3.5 py-3 text-base leading-normal text-foreground tabular-nums",
  "data-[disabled]:cursor-not-allowed",
  // Empty, the label sits where the time goes: the parts show once it moves out of their way.
  "[&[data-empty]:not(:focus-within)>*]:opacity-0",
].join(" ")

const SEGMENT = [
  "rounded-sm border-0 bg-transparent px-0.5 text-center text-foreground caret-transparent outline-none field-sizing-content",
  "placeholder:text-muted-foreground disabled:cursor-not-allowed",
  // The part you're typing in is lit, like a native time field's. UI SDK selects a filled part's digits: the light stays ours.
  "focus:bg-(--item-highlight) selection:bg-transparent",
  "forced-colors:focus:forced-color-adjust-none forced-colors:focus:bg-[Highlight] forced-colors:focus:text-[HighlightText]",
  "data-[type=literal]:px-0 group-data-[empty]/time:data-[type=literal]:text-muted-foreground",
].join(" ")

// Hands what only the input's own children can read to the field around it.
function Sync<T>({ value, onChange }: { value: T; onChange: (value: T) => void }) {
  useEffect(() => onChange(value), [value, onChange])
  return null
}

const hasTime = (state: TimeInputState) => state.segments.some((segment) => segment.editable && !segment.empty)

export type TimeInputProps = Omit<ComponentProps<typeof SdkTimeInput>, "className" | "style" | "render" | "children"> & FieldShared

/** A field to type a time in, a part at a time, on the clock of the reader's language. */
export function TimeInput({ label, description, error, className, disabled, controller, ...rest }: TimeInputProps) {
  const [filled, setFilled] = useState(Boolean(rest.value ?? rest.defaultValue))
  const [wrong, setWrong] = useState(false)
  const [own] = useState(createTimeInputController)
  const time = controller ?? own
  const fresh = useRef(false)
  return (
    <FloatingField
      label={label}
      description={description}
      error={error}
      invalid={wrong}
      className={className}
      disabled={disabled}
      filled={filled}
      box={(field, decoration) => (
        <div
          {...field}
          // Empty, the label hides the parts, so a press anywhere starts at the first one, as a press on a label does.
          // It waits for mousedown, which a touch that scrolls never sends, and keeps the browser and UI SDK (on click) from
          // moving on to the part under the pointer.
          onPointerDownCapture={(event) => {
            fresh.current = !filled && !disabled && !rest.readOnly && !event.currentTarget.contains(document.activeElement)
            if (fresh.current) event.stopPropagation()
          }}
          onMouseDownCapture={(event) => {
            if (!fresh.current) return
            event.preventDefault()
            event.stopPropagation()
            time.focus()
          }}
          onClickCapture={(event) => {
            if (!fresh.current) return
            fresh.current = false
            event.stopPropagation()
          }}
        >
          {/* The parts are disabled one by one: the group says so too, for what reads it as a whole, like its label. */}
          <SdkTimeInput {...rest} controller={time} disabled={disabled} aria-disabled={disabled || undefined} className={BOX}>
            {(state) => (
              <>
                {state.segments.map((segment) => (
                  <TimeInputSegment key={segment.key} segment={segment} className={SEGMENT} />
                ))}
                <Sync value={hasTime(state)} onChange={setFilled} />
                <Sync value={state.invalid} onChange={setWrong} />
              </>
            )}
          </SdkTimeInput>
          {decoration}
        </div>
      )}
    />
  )
}
