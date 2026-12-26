"use client"

import { InputGroup } from "@ui-sdk/react/input"
import { Textarea as SdkTextarea } from "@ui-sdk/react/textarea"
import { useRef, useState, type ComponentProps, type PointerEvent } from "react"
import { FIELD_CONTROL, FloatingField, type FieldShared } from "@/components/ily2a/input"
import { cn } from "@/lib/utils"

// The middle of the first line: 12px of space above it and half its 24px.
const FIRST_LINE = 24
const MIN_HEIGHT = 120

export type TextareaProps = Omit<ComponentProps<typeof SdkTextarea>, "className" | "style" | "render"> &
  FieldShared & {
    /** A grip in the corner that drags the height, with a mouse or a finger. Double-click it to go back. */
    resizable?: boolean
  }

// The browser's own grip can't be dragged on a phone, or restyled everywhere. Hidden from screen readers like
// that one: everything in the field can be reached without it.
function Grip({ onHeight }: { onHeight: (height: number | undefined) => void }) {
  const drag = useRef<{ y: number; height: number } | null>(null)
  const end = () => {
    drag.current = null
  }
  return (
    <span
      aria-hidden="true"
      data-slot="textarea-grip"
      className="absolute right-1 bottom-1 size-3 cursor-ns-resize touch-none text-muted-foreground select-none after:absolute after:-top-4 after:-right-1 after:-bottom-3 after:-left-6 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground active:text-primary"
      // Keeps the focus where it is.
      onMouseDown={(event) => event.preventDefault()}
      onPointerDown={(event: PointerEvent<HTMLSpanElement>) => {
        const box = event.currentTarget.parentElement
        if (event.button !== 0 || !box) return
        event.currentTarget.setPointerCapture(event.pointerId)
        drag.current = { y: event.clientY, height: box.offsetHeight }
      }}
      onPointerMove={(event) => {
        if (drag.current) onHeight(Math.max(MIN_HEIGHT, Math.round(drag.current.height + event.clientY - drag.current.y)))
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onDoubleClick={() => onHeight(undefined)}
    >
      <svg viewBox="0 0 12 12" className="size-full" fill="none" stroke="currentColor" strokeWidth={1.25} strokeLinecap="round">
        <path d="M10.5 2L2 10.5M10.5 7L7 10.5" />
      </svg>
    </span>
  )
}

export function Textarea({
  label,
  description,
  error,
  className,
  disabled,
  value,
  defaultValue,
  onValueChange,
  onFocus,
  rows = 4,
  autoResize = true,
  resizable = true,
  ...rest
}: TextareaProps) {
  const [typed, setTyped] = useState(() => Boolean(defaultValue))
  const [height, setHeight] = useState<number>()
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
            // Firefox empties a field nobody wrote to when it redraws just as text lands in one piece (dictation, an
            // emoji picker), which UI SDK's does. Writing nothing in it first is enough to stop that.
            onFocus={(event) => {
              if (!event.currentTarget.value) event.currentTarget.value = ""
              onFocus?.(event)
            }}
            // Both limits, so a dragged height holds whatever autoResize asks for.
            style={height ? { minHeight: height, maxHeight: height, overflowY: "auto" } : undefined}
            className={cn(
              FIELD_CONTROL,
              // See-through borders stand in for the space above and below: text scrolls out of sight under
              // them, so it never runs into the floated label. High Contrast paints borders, so there they take the
              // colour it gives the field.
              "max-h-80 min-h-30 resize-none border-y-[12px] border-transparent py-0 forced-colors:border-[Canvas]",
            )}
          />
          {decoration}
          {resizable && !disabled && <Grip onHeight={setHeight} />}
        </InputGroup>
      )}
    />
  )
}
