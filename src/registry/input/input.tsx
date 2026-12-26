"use client"

import { Field, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/react/field"
import { Input as SdkInput, InputClear as SdkInputClear, InputGroup } from "@ui-sdk/react/input"
import {
  PasswordInput as SdkPasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@ui-sdk/react/password-input"
import { motion, useReducedMotion, type Transition } from "motion/react"
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type FocusEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react"
import { cn } from "@/lib/utils"

const MORPH: Transition = { duration: 0.2, ease: [0.23, 1, 0.32, 1] }
const INSTANT: Transition = { duration: 0 }
const LABEL_SCALE = 0.8
const LABEL_LEFT = 14 // px: the label's left-3.5 and the control's px-3.5; keep them equal
const GAP_PAD = 4

/** The text's place and fill inside a FloatingField's box. */
export const FIELD_CONTROL = [
  // Focus shows in the outline's colour, which High Contrast doesn't paint: outline-hidden draws one there, and only there.
  "block w-full rounded-lg border-0 bg-(--field) px-3.5 py-3 text-base leading-normal text-foreground outline-none focus-visible:outline-hidden",
  "placeholder:text-muted-foreground placeholder:opacity-0 focus:placeholder:opacity-100",
  "disabled:cursor-not-allowed",
  // A search field gets the browser's own clear button and icon; InputClear is ours.
  "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
  // Autofill paints its own fill and text colour; a transition too slow to see keeps ours, and its start tells us it filled.
  "autofill:transition-[background-color] autofill:duration-[99999s] autofill:[-webkit-text-fill-color:var(--foreground)]",
  "[&:-webkit-autofill]:transition-[background-color] [&:-webkit-autofill]:duration-[99999s] [&:-webkit-autofill]:[-webkit-text-fill-color:var(--foreground)]",
].join(" ")

function isAutofilled(el: Element) {
  try {
    return el.matches(":autofill")
  } catch {
    try {
      return el.matches(":-webkit-autofill")
    } catch {
      return false
    }
  }
}

// A browser can fill a saved email or password on load without reporting the value until the visitor interacts,
// so the field watches for the autofill style instead.
function useAutofill(ref: RefObject<HTMLElement | null>) {
  const [autofilled, setAutofilled] = useState(false)
  useEffect(() => {
    const box = ref.current
    if (!box) return
    const check = () => {
      const input = box.querySelector("input, textarea")
      setAutofilled(input ? isAutofilled(input) : false)
    }
    const timers = [0, 300, 1000].map((ms) => setTimeout(check, ms))
    box.addEventListener("transitionrun", check)
    box.addEventListener("transitionstart", check)
    box.addEventListener("input", check)
    return () => {
      timers.forEach(clearTimeout)
      box.removeEventListener("transitionrun", check)
      box.removeEventListener("transitionstart", check)
      box.removeEventListener("input", check)
    }
  }, [ref])
  return autofilled
}

const END = "absolute inset-y-0 right-3 flex items-center"
// An 18px icon in a 24px button that takes no more room than the icon, with a 44px tap area: the ::after reaches 10px past each side.
const ICON_BUTTON =
  "relative -m-0.75 rounded-sm p-0.75 text-muted-foreground outline-none after:absolute after:-inset-2.5 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none [&_svg]:size-4.5"
const MESSAGE = "text-xs leading-normal"

type Box = { w: number; h: number; r: number }

function useBox(ref: RefObject<HTMLElement | null>): Box {
  const [box, setBox] = useState<Box>({ w: 0, h: 0, r: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () =>
      setBox({ w: el.offsetWidth, h: el.offsetHeight, r: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return box
}

// The outline, drawn so it can open a notch for the floated label: a border can't.
function Outline({ box, gap, stroke, transition }: { box: Box; gap: number; stroke: string; transition: Transition }) {
  const { w, h } = box
  if (!w || !h) return null
  const r = Math.min(box.r, h / 2, w / 2)
  const start = LABEL_LEFT - GAP_PAD
  const sides = `L ${w - r} 0 Q ${w} 0 ${w} ${r} L ${w} ${h - r} Q ${w} ${h} ${w - r} ${h} L ${r} ${h} Q 0 ${h} 0 ${h - r} L 0 ${r} Q 0 0 ${r} 0`
  const d = gap ? `M ${start + gap + GAP_PAD * 2} 0 ${sides} L ${start} 0` : `M ${r} 0 ${sides} Z`
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
      {/* High Contrast leaves an SVG's colours alone: the edge takes the system's text colour there. */}
      <motion.path d={d} fill="none" strokeWidth={1} strokeLinecap="round" className="forced-colors:stroke-[CanvasText]!" initial={false} animate={{ stroke }} transition={transition} />
    </svg>
  )
}

export type FieldBoxProps = {
  ref: Ref<HTMLDivElement>
  className: string
  onFocus: (event: FocusEvent<HTMLDivElement>) => void
  onBlur: (event: FocusEvent<HTMLDivElement>) => void
}

export type FieldShared = {
  /** The floating label. It sits in the field, and moves into the outline on focus or once there's text. */
  label: ReactNode
  /** A line under the field. */
  description?: ReactNode
  /** Your own error, like one from the server: the field shows as invalid while it's set. */
  error?: ReactNode
  className?: string
}

type BodyProps = FieldShared & {
  invalid: boolean
  filled: boolean
  /** A heads-up under the field, like Caps Lock. Announced when it appears. */
  notice?: ReactNode
  /** Renders the box: the control, anything beside it, and the decoration (outline and label) last. */
  box: (props: FieldBoxProps, decoration: ReactNode) => ReactNode
  /** Looks focused whatever has focus, like a select while its list is open. */
  active?: boolean
  /** Where the label's middle rests in an empty field. A tall field sets it to its first line, in px. */
  labelTop?: number | string
}

function Body({ invalid, filled, notice, label, description, error, box, active = false, labelTop = "50%" }: BodyProps) {
  const reduced = useReducedMotion()
  const transition = reduced ? INSTANT : MORPH
  const boxRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const size = useBox(boxRef)
  const labelSize = useBox(labelRef)
  const [hasFocus, setFocused] = useState(false)
  const focused = hasFocus || active
  const autofilled = useAutofill(boxRef)
  const floated = focused || filled || autofilled

  const stroke = invalid ? "var(--destructive)" : focused ? "var(--field-border-focus)" : "var(--field-border)"
  const color = invalid ? "var(--destructive)" : focused ? "var(--primary)" : "var(--muted-foreground)"
  // Only the control counts: tabbing to the password toggle leaves the label where it is.
  const onControl = (event: FocusEvent) => event.target.matches("input, textarea, [data-slot=select-trigger]")

  const decoration = (
    <>
      <Outline box={size} gap={floated ? labelSize.w * LABEL_SCALE : 0} stroke={stroke} transition={transition} />
      <FieldLabel
        className="pointer-events-none absolute left-3.5 origin-top-left -translate-y-1/2 text-base leading-none select-none"
        render={
          <motion.label
            data-floated={floated ? "" : undefined}
            initial={false}
            animate={{ top: floated ? 0 : labelTop, scale: floated ? LABEL_SCALE : 1, color }}
            transition={transition}
          />
        }
      >
        <span ref={labelRef}>{label}</span>
      </FieldLabel>
    </>
  )

  return (
    <>
      {box(
        {
          ref: boxRef,
          // Until the outline can measure the box, a plain ring stands in, so the field never renders without an edge.
          className: cn("relative rounded-lg", !size.w && "shadow-[inset_0_0_0_1px_var(--field-border)]"),
          onFocus: (event) => onControl(event) && setFocused(true),
          onBlur: (event) => onControl(event) && setFocused(false),
        },
        decoration,
      )}
      {/* Always in the page, so screen readers hear what appears in it; empty, it takes back the gap above it. */}
      <div aria-live="polite" className="empty:-mt-2">
        {notice && <p className={cn(MESSAGE, "text-muted-foreground")}>{notice}</p>}
      </div>
      {description && <FieldDescription className={cn(MESSAGE, "text-muted-foreground")}>{description}</FieldDescription>}
      {error ? (
        <div aria-live="polite">
          <FieldError match className={cn(MESSAGE, "text-destructive")}>{error}</FieldError>
        </div>
      ) : (
        <FieldError className={cn(MESSAGE, "text-destructive")} />
      )}
    </>
  )
}

/** The floating label, the notched outline and the messages, for a control of your own. Input, Textarea and Select are built on it. */
export function FloatingField({
  disabled,
  className,
  error,
  invalid,
  ...body
}: Omit<BodyProps, "invalid"> & {
  disabled?: boolean
  /** Invalid with the reason said elsewhere, like under a pair of fields. */
  invalid?: boolean
}) {
  return (
    <Field
      disabled={disabled}
      invalid={error || invalid ? true : undefined}
      className={cn("flex flex-col gap-2 data-[disabled]:opacity-50", className)}
      render={(props, state) => (
        <div {...props}>
          <Body {...body} error={error} invalid={state.invalid} />
        </div>
      )}
    />
  )
}

function useFilled(value: string | undefined, defaultValue: string | undefined) {
  const [typed, setTyped] = useState(() => Boolean(defaultValue))
  return [value === undefined ? typed : value !== "", setTyped] as const
}

export type InputProps = Omit<ComponentProps<typeof SdkInput>, "className" | "style" | "render"> &
  FieldShared & {
    /** Something at the end of the field, like an icon button. It gets 44px. */
    end?: ReactNode
  }

export function Input({
  label,
  description,
  error,
  className,
  end,
  disabled,
  value,
  defaultValue,
  onValueChange,
  ...rest
}: InputProps) {
  const [filled, setFilled] = useFilled(value, defaultValue)
  return (
    <FloatingField
      label={label}
      description={description}
      error={error}
      className={className}
      disabled={disabled}
      filled={filled}
      box={(box, decoration) => (
        <InputGroup {...box}>
          <SdkInput
            {...rest}
            disabled={disabled}
            value={value}
            defaultValue={defaultValue}
            onValueChange={(next, details) => {
              setFilled(next !== "")
              onValueChange?.(next, details)
            }}
            className={cn(FIELD_CONTROL, end != null && "pr-11")}
          />
          {end != null && <div className={END}>{end}</div>}
          {decoration}
        </InputGroup>
      )}
    />
  )
}

/** Empties the field and puts focus back in it. Shows only while there's text; Escape in the field does the same. Give it an aria-label. */
export function InputClear({ className, ...props }: Omit<ComponentProps<typeof SdkInputClear>, "className"> & { className?: string }) {
  return <SdkInputClear className={cn(ICON_BUTTON, className)} {...props} />
}

/** An icon button for a field's end slot, styled like the password toggle. Give it an aria-label. */
export function InputButton({ className, type = "button", ...props }: ComponentProps<"button">) {
  return <button type={type} className={cn(ICON_BUTTON, className)} {...props} />
}

function ViewIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M21.544 11.045C21.848 11.4713 22 11.6845 22 12C22 12.3155 21.848 12.5287 21.544 12.955C20.1779 14.8706 16.6892 19 12 19C7.31078 19 3.8221 14.8706 2.45604 12.955C2.15201 12.5287 2 12.3155 2 12C2 11.6845 2.15201 11.4713 2.45604 11.045C3.8221 9.12944 7.31078 5 12 5C16.6892 5 20.1779 9.12944 21.544 11.045Z" />
      <path d="M15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15C13.6569 15 15 13.6569 15 12Z" />
    </svg>
  )
}

function ViewOffIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M19.439 15.439C20.3636 14.5212 21.0775 13.6091 21.544 12.955C21.848 12.5287 22 12.3155 22 12C22 11.6845 21.848 11.4713 21.544 11.045C20.1779 9.12944 16.6892 5 12 5C11.0922 5 10.2294 5.15476 9.41827 5.41827M6.74742 6.74742C4.73118 8.1072 3.24215 9.94266 2.45604 11.045C2.15201 11.4713 2 11.6845 2 12C2 12.3155 2.15201 12.5287 2.45604 12.955C3.8221 14.8706 7.31078 19 12 19C13.9908 19 15.7651 18.2557 17.2526 17.2526" />
      <path d="M9.85786 10C9.32783 10.53 9 11.2623 9 12.0711C9 13.6887 10.3113 15 11.9289 15C12.7377 15 13.47 14.6722 14 14.1421" />
      <path d="M3 3L21 21" />
    </svg>
  )
}

export type PasswordInputProps = Omit<
  ComponentProps<typeof SdkPasswordInput>,
  "className" | "style" | "render" | "children"
> &
  FieldShared & {
    /** The toggle's name. It keeps it while the password shows: aria-pressed says which. */
    toggleLabel?: string
    /** Shown under the field while Caps Lock is on and the field has focus. false: never. */
    capsLockWarning?: ReactNode
  }

// Hands UI SDK's Caps Lock state, which only the parts inside the field can read, to the message under it.
function SyncCapsLock({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  useEffect(() => onChange(on), [on, onChange])
  return null
}

export function PasswordInput({
  label,
  description,
  error,
  className,
  toggleLabel = "Show password",
  capsLockWarning = "Caps Lock is on.",
  disabled,
  value,
  defaultValue,
  onValueChange,
  ...rest
}: PasswordInputProps) {
  const [filled, setFilled] = useFilled(value, defaultValue)
  const [capsLock, setCapsLock] = useState(false)
  return (
    <FloatingField
      label={label}
      description={description}
      error={error}
      className={className}
      disabled={disabled}
      filled={filled}
      notice={capsLock && capsLockWarning !== false ? capsLockWarning : null}
      box={(box, decoration) => (
        <SdkPasswordInput
          {...rest}
          {...box}
          disabled={disabled}
          value={value}
          defaultValue={defaultValue}
          onValueChange={(next, details) => {
            setFilled(next !== "")
            onValueChange?.(next, details)
          }}
        >
          <PasswordInputControl
            className={cn(FIELD_CONTROL, "pr-11")}
            render={(props, state) => (
              <>
                <input {...props} />
                <SyncCapsLock on={state.capsLock} onChange={setCapsLock} />
              </>
            )}
          />
          <div className={END}>
            <PasswordInputToggle aria-label={toggleLabel} className={ICON_BUTTON}>
              {(state) => (state.visible ? <ViewOffIcon /> : <ViewIcon />)}
            </PasswordInputToggle>
          </div>
          {decoration}
        </SdkPasswordInput>
      )}
    />
  )
}
