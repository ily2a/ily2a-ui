"use client"

import { announce, prepareAnnouncements } from "@ui-sdk/core"
import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemText,
  ComboboxList,
  createComboboxController,
} from "@ui-sdk/react/combobox"
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, type Transition } from "motion/react"
import { useEffect, useState, type ClipboardEvent, type InputHTMLAttributes, type KeyboardEvent, type ReactNode } from "react"
import { FloatingField, type FieldShared } from "@/components/ily2a/input"
import { cn } from "@/lib/utils"

const SPRING: Transition = { type: "spring", stiffness: 420, damping: 32 }
const INSTANT: Transition = { duration: 0 }
const SEPARATOR = /[,;\n\t]+/
// Any other change is the list closing, which empties UI SDK's text. Here it's a tag in the making.
const WRITES = new Set(["input-change", "item-press", "clear-press", "reset"])

// The text closes into a chip: it starts where and as big as it was typed, and the box comes in around it.
const CHIP = { typed: {}, chip: { opacity: 1, scale: 1 }, gone: { opacity: 0, scale: 0.85 } }
const BOX = { typed: { opacity: 0, scaleX: 1.15, scaleY: 1.35 }, chip: { opacity: 1, scaleX: 1, scaleY: 1 } }
const TEXT = { typed: { x: -5, scale: 16 / 14 }, chip: { x: 0, scale: 1 } }
const CROSS = { typed: { opacity: 0, scale: 0.5 }, chip: { opacity: 1, scale: 1 } }

const same = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase()

/** One tag. `nudge` counts the times it was typed again. */
function Chip({ tag, nudge, removeLabel, fixed, transition }: { tag: string; nudge: number; removeLabel: string; fixed?: boolean; transition: Transition }) {
  const reduced = useReducedMotion()
  const x = useMotionValue(0)
  useEffect(() => {
    if (nudge && !reduced) animate(x, [0, -4, 4, -2, 0], { duration: 0.3 })
  }, [nudge, reduced, x])

  return (
    <motion.span style={{ x }} className="flex max-w-full min-w-0">
      <ComboboxChip value={tag} className="relative flex h-8 max-w-full min-w-0 items-center rounded-md outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
        <motion.span
          aria-hidden="true"
          variants={BOX}
          transition={transition}
          className={cn("absolute inset-0 rounded-md border border-(--glass-border) bg-(--glass-bg) transition-[border-color] duration-200", nudge > 0 && "border-primary")}
        />
        <motion.span variants={TEXT} transition={transition} className={cn("relative origin-left truncate rtl:origin-right ps-2.5 text-sm leading-normal font-medium text-foreground", fixed && "pe-2.5")}>
          {tag}
        </motion.span>
        {!fixed && (
          <motion.span variants={CROSS} transition={transition} className="relative flex">
            <ComboboxChipRemove
              aria-label={removeLabel}
              className="relative mx-1 grid size-6 cursor-pointer place-items-center rounded-sm text-muted-foreground outline-none after:absolute after:-inset-1 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground disabled:cursor-not-allowed pointer-coarse:after:-inset-2.5"
            >
              {/* Hugeicons cancel-01. */}
              <svg aria-hidden="true" viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 5L5 19M5 5L19 19" />
              </svg>
            </ComboboxChipRemove>
          </motion.span>
        )}
      </ComboboxChip>
    </motion.span>
  )
}

// Without suggestions it's a plain text field, so it doesn't promise a list.
function plain({ role, "aria-expanded": _expanded, "aria-autocomplete": _autocomplete, "aria-controls": _controls, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  void [role, _expanded, _autocomplete, _controls]
  return <input {...props} />
}

type Details = { reason: string; cancel: () => void }

export type TagInputProps = FieldShared & {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (tags: string[], details: Details) => void
  /** Tags to pick from as you type. */
  suggestions?: string[]
  /** Only takes tags from the suggestions. */
  onlySuggestions?: boolean
  /** Says why a tag can't be added, or nothing when it can. What was typed stays, with the reason under it. */
  validate?: (tag: string) => string | null | undefined
  /** The most tags it takes. */
  max?: number
  /** Shown once the label has moved out of its way. */
  placeholder?: string
  /** A form gets one value per tag under this name. */
  name?: string
  form?: string
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  /** What it says, and what screen readers hear. Leave them out for English. */
  removeLabel?: (tag: string) => string
  addedLabel?: (tag: string) => string
  removedLabel?: (tag: string) => string
  duplicateLabel?: (tag: string) => string
  fullLabel?: string
  empty?: ReactNode
}

/** A field whose text closes into tags. */
export function TagInput({
  label,
  description,
  error,
  className,
  value,
  defaultValue,
  onValueChange,
  suggestions = [],
  onlySuggestions = false,
  validate,
  max,
  placeholder,
  disabled,
  readOnly,
  removeLabel = (tag) => `Remove ${tag}`,
  addedLabel = (tag) => `${tag} added`,
  removedLabel = (tag) => `${tag} removed`,
  duplicateLabel = (tag) => `${tag} is already there.`,
  fullLabel = "That's as many as it takes.",
  empty = "Nothing matches.",
  ...rest
}: TagInputProps) {
  const transition = useReducedMotion() ? INSTANT : SPRING
  const [combobox] = useState(() => createComboboxController<string, true>())
  const [own, setOwn] = useState(defaultValue ?? [])
  const [text, setText] = useState("")
  const [wantsOpen, setWantsOpen] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  useEffect(() => prepareAnnouncements(document), [])
  const [nudged, setNudged] = useState({ tag: "", count: 0 })
  const tags = value ?? own
  const left = suggestions.filter((suggestion) => !tags.some((tag) => same(tag, suggestion)))
  const matches = left.some((suggestion) => suggestion.toLocaleLowerCase().includes(text.trim().toLocaleLowerCase()))
  const lists = suggestions.length > 0
  const full = max !== undefined && tags.length >= max
  const open = wantsOpen && !full && (matches || (onlySuggestions && text.trim() !== ""))

  /** Adds what it can, and gives back the text it couldn't. */
  function add(parts: string[]) {
    const next = [...combobox.getValue()]
    const added: string[] = []
    const refused: string[] = []
    let reason: string | null = null
    let said: string | null = null
    for (const part of parts) {
      const typed = part.trim()
      if (!typed) continue
      const tag = suggestions.find((suggestion) => same(suggestion, typed)) ?? typed
      const twin = next.find((each) => same(each, tag))
      const why = validate?.(tag)
      if (twin !== undefined) {
        said = duplicateLabel(twin)
        setNudged(({ count }) => ({ tag: twin, count: count + 1 }))
      } else if (max !== undefined && next.length >= max) {
        said = fullLabel
        refused.push(typed)
      } else if (onlySuggestions && !suggestions.includes(tag)) {
        refused.push(typed)
      } else if (why) {
        reason ??= why
        refused.push(typed)
      } else {
        next.push(tag)
        added.push(tag)
      }
    }
    if (added.length > 0 && combobox.setValue(next, { reason: "input-change" })) announce(added.map(addedLabel).join(", "))
    setProblem(reason)
    setNotice(said)
    return refused.join(", ")
  }

  const write = (next: string) => {
    combobox.setQuery(next, { reason: "item-press" })
    setText(next)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // A highlighted suggestion is UI SDK's to pick.
    if (event.key !== "Enter" || event.nativeEvent.isComposing || !text.trim() || combobox.getHighlighted() !== null) return
    event.preventDefault()
    write(add([text]))
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text")
    if (readOnly || !SEPARATOR.test(pasted.trim())) return
    event.preventDefault()
    const { value: before, selectionStart, selectionEnd } = event.currentTarget
    write(add((before.slice(0, selectionStart ?? before.length) + pasted + before.slice(selectionEnd ?? before.length)).split(SEPARATOR)))
  }

  function onBlur() {
    // UI SDK doesn't close a list that nothing matched, and it would be back with the text gone.
    setWantsOpen(false)
    write(onlySuggestions ? "" : add([text]))
  }

  return (
    <FloatingField
      label={label}
      description={description}
      error={error ?? problem}
      notice={notice}
      className={className}
      disabled={disabled}
      filled={tags.length > 0 || text !== ""}
      active={open}
      box={(box, decoration) => (
        <div {...box}>
          <Combobox<string>
            {...rest}
            multiple
            controller={combobox}
            value={value}
            defaultValue={defaultValue}
            onValueChange={(next, details) => {
              onValueChange?.(next, details)
              if (details.canceled) return
              setOwn(next)
              setNotice(null)
              // Or it would open by itself once one is taken away.
              if (max !== undefined && next.length >= max) setWantsOpen(false)
            }}
            onQueryChange={(next, details) => {
              if (!WRITES.has(details.reason)) return details.cancel()
              if (details.reason === "input-change" && !details.composing && SEPARATOR.test(next)) {
                details.cancel()
                const parts = next.split(SEPARATOR)
                const last = parts.pop() ?? ""
                const refused = add(parts)
                return write(refused && last ? `${refused}, ${last}` : refused || last.trimStart())
              }
              setText(next)
              if (details.reason === "input-change") {
                setProblem(null)
                setNotice(null)
              }
            }}
            open={open}
            onOpenChange={(next) => {
              setWantsOpen(next && lists && !full)
              if (next && full) setNotice(fullLabel)
            }}
            maxSelected={max}
            autoHighlight={onlySuggestions}
            disabled={disabled}
            readOnly={readOnly}
            announcement={(change) => (change.type === "removed" ? removedLabel(change.label) : undefined)}
          >
            <ComboboxChips className="flex min-h-12 cursor-text flex-wrap items-center gap-1.5 rounded-lg bg-(--field) p-2 data-[disabled]:cursor-not-allowed">
              <AnimatePresence initial={false} mode="popLayout">
                {tags.map((tag) => (
                  <motion.span key={tag} layout="position" variants={CHIP} initial="typed" animate="chip" exit="gone" transition={transition} className="flex max-w-full min-w-0">
                    <Chip tag={tag} nudge={nudged.tag === tag && notice ? nudged.count : 0} removeLabel={removeLabel(tag)} fixed={readOnly} transition={transition} />
                  </motion.span>
                ))}
              </AnimatePresence>
              <motion.span layout="position" transition={transition} className="flex min-w-24 flex-1">
                <ComboboxInput
                  placeholder={tags.length > 0 ? undefined : placeholder}
                  onKeyDown={onKeyDown}
                  onPaste={onPaste}
                  onBlur={onBlur}
                  className="h-8 w-full min-w-0 bg-transparent px-1.5 text-base leading-normal text-foreground outline-none placeholder:text-muted-foreground placeholder:opacity-0 focus:placeholder:opacity-100 disabled:cursor-not-allowed"
                  {...(lists ? {} : { render: plain })}
                />
              </motion.span>
            </ComboboxChips>
            {lists && (
              <ComboboxContent
                sideOffset={6}
                className={cn(
                  "z-50 max-h-[min(20rem,var(--available-height))] w-(--anchor-width) overflow-y-auto overscroll-contain rounded-lg border border-(--field-border) bg-popover p-1 text-popover-foreground shadow-[0_8px_32px_var(--shadow-deep)] outline-none",
                  // It unrolls from the field's edge, like the Combobox's. The negative inset leaves room for the shadow.
                  "transition-[clip-path,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [clip-path:inset(-40px)] data-ending-style:duration-150",
                  "data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-opacity",
                  "motion-safe:data-[side=bottom]:data-ending-style:[clip-path:inset(0_0_100%_0)] motion-safe:data-[side=bottom]:data-starting-style:[clip-path:inset(0_0_100%_0)]",
                  "motion-safe:data-[side=top]:data-ending-style:[clip-path:inset(100%_0_0_0)] motion-safe:data-[side=top]:data-starting-style:[clip-path:inset(100%_0_0_0)]",
                )}
              >
                <ComboboxEmpty className="text-sm leading-normal text-muted-foreground data-empty:px-2.5 data-empty:py-2">{empty}</ComboboxEmpty>
                <ComboboxList>
                  {left.map((suggestion) => (
                    <ComboboxItem
                      key={suggestion}
                      value={suggestion}
                      className="flex min-h-10 cursor-default items-center rounded-md px-2.5 py-2 text-base leading-[1.4] text-foreground outline-none select-none data-[disabled]:opacity-50 data-highlighted:bg-(--item-highlight) data-highlighted:outline-hidden data-highlighted:forced-colors:-outline-offset-2"
                    >
                      <ComboboxItemText className="min-w-0 [&_mark]:bg-transparent [&_mark]:font-bold [&_mark]:text-primary" />
                    </ComboboxItem>
                  ))}
                </ComboboxList>
              </ComboboxContent>
            )}
          </Combobox>
          {decoration}
        </div>
      )}
    />
  )
}
