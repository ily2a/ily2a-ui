"use client"

import {
  NumberInput as SdkNumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@ui-sdk/react/number-input"
import { motion, useReducedMotion, type Transition } from "motion/react"
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type RefObject } from "react"
import { FIELD_CONTROL, FloatingField, type FieldShared } from "@/components/ily2a/input"
import { cn } from "@/lib/utils"

const ROLL: Transition = { type: "spring", stiffness: 420, damping: 32 }
// Each digit starts a little after the one on its right.
const STAGGER = 0.02
const SETTLED = 450 // ms, then the field shows its own text again

// As tall as the field, so it's a 44px target. Tab skips both: the arrow keys in the field do the same.
const STEP = [
  "grid h-full w-11 cursor-pointer touch-manipulation place-items-center text-muted-foreground outline-none select-none [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground",
  "data-[disabled]:cursor-not-allowed data-[disabled]:text-muted-foreground group-not-data-[disabled]/number:data-[disabled]:opacity-50",
  "[&_svg]:transition-[scale] [&_svg]:duration-200 [&_svg]:ease-[cubic-bezier(0.23,1,0.32,1)] active:not-data-[disabled]:[&_svg]:scale-95 motion-reduce:[&_svg]:transition-none",
].join(" ")

function Glyph({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}

/** What the field said just before a change, and whether the change was typed. */
type Cue = { text: string; typed: boolean }
type Turn = { id: number; before: string; after: string; up: boolean }

/** The number turning over, drawn on top of the field while its own text is see-through. */
function Digits({ value, inputRef, cueRef }: { value: number | null; inputRef: RefObject<HTMLInputElement | null>; cueRef: RefObject<Cue | null> }) {
  const reduced = useReducedMotion()
  const last = useRef<{ value: number | null; text: string } | null>(null)
  const [turn, setTurn] = useState<Turn | null>(null)

  useLayoutEffect(() => {
    const field = inputRef.current
    if (!field) return
    const before = last.current
    const text = cueRef.current?.text ?? before?.text
    const typed = cueRef.current?.typed ?? false
    cueRef.current = null
    const after = field.value
    last.current = { value, text: after }
    // What you type is already where you typed it. A number too long for the field scrolls, so it can't be drawn over.
    if (reduced || typed || before?.value == null || value === null || !text || text === after || field.scrollWidth > field.clientWidth) {
      setTurn(null)
      return
    }
    const up = value > before.value
    setTurn((shown) => ({ id: (shown?.id ?? 0) + 1, before: text, after, up }))
  }, [value, inputRef, cueRef, reduced])

  useEffect(() => {
    if (!turn) return
    const timer = setTimeout(() => setTurn(null), SETTLED)
    return () => clearTimeout(timer)
  }, [turn])

  if (!turn) return null
  const { id, before, after, up } = turn
  return (
    <span
      aria-hidden="true"
      data-rolling=""
      className="pointer-events-none absolute inset-x-3.5 inset-y-3 overflow-clip text-base leading-normal whitespace-pre text-foreground tabular-nums"
    >
      {[...after].map((digit, index) => {
        // Counted from the right, so the units stay the units when the number grows.
        const place = after.length - index
        const old = before[before.length - place]
        if (old === digit) return <span key={place}>{digit}</span>
        const transition = { ...ROLL, delay: (place - 1) * STAGGER }
        return (
          <span key={`${place}-${id}`} className="relative inline-block">
            <motion.span className="inline-block" initial={{ y: up ? "100%" : "-100%", opacity: 0 }} animate={{ y: "0%", opacity: 1 }} transition={transition}>
              {digit}
            </motion.span>
            {old && (
              <motion.span className="absolute inset-0" initial={{ y: "0%", opacity: 1 }} animate={{ y: up ? "-100%" : "100%", opacity: 0 }} transition={transition}>
                {old}
              </motion.span>
            )}
          </span>
        )
      })}
    </span>
  )
}

export type NumberInputProps = Omit<ComponentProps<typeof SdkNumberInput>, "className" | "style" | "render" | "children" | "placeholder"> &
  FieldShared & {
    placeholder?: string
    /** The minus button's name. */
    decrementLabel?: string
    /** The plus button's name. */
    incrementLabel?: string
  }

/** A number you type or step, whose digits roll when it changes. */
export function NumberInput({
  label,
  description,
  error,
  className,
  placeholder,
  decrementLabel = "Decrease",
  incrementLabel = "Increase",
  disabled,
  value,
  defaultValue,
  onValueChange,
  ...rest
}: NumberInputProps) {
  const input = useRef<HTMLInputElement>(null)
  const cue = useRef<Cue | null>(null)
  const [has, setHas] = useState(defaultValue != null)

  return (
    <FloatingField
      label={label}
      description={description}
      error={error}
      className={className}
      disabled={disabled}
      filled={value === undefined ? has : value !== null}
      box={(box, decoration) => (
        <SdkNumberInput
          {...rest}
          disabled={disabled}
          value={value}
          defaultValue={defaultValue}
          onValueChange={(next, details) => {
            onValueChange?.(next, details)
            if (details.canceled) return
            cue.current = { text: input.current?.value ?? "", typed: details.reason === "input-change" || details.reason === "input-commit" }
            setHas(next !== null)
          }}
        >
          <NumberInputGroup {...box} className={cn("group/number", box.className)}>
            <NumberInputControl
              ref={input}
              placeholder={placeholder}
              className={cn(FIELD_CONTROL, "pr-23 caret-foreground tabular-nums group-has-data-rolling/number:text-(--color-clear)")}
              render={(props, state) => (
                <>
                  <input {...props} />
                  <Digits value={state.value} inputRef={input} cueRef={cue} />
                </>
              )}
            />
            <div className="absolute inset-y-0 right-1 flex">
              <NumberInputDecrement aria-label={decrementLabel} className={STEP}>
                <Glyph d="M20 12L4 12" />
              </NumberInputDecrement>
              <NumberInputIncrement aria-label={incrementLabel} className={STEP}>
                <Glyph d="M12 4V20M20 12H4" />
              </NumberInputIncrement>
            </div>
            {decoration}
          </NumberInputGroup>
        </SdkNumberInput>
      )}
    />
  )
}
