"use client"

import { TokenInput, TokenInputEditor, TokenInputToken, toLabel, type TokenInputValue } from "@ui-sdk/react/token-input"
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuGroup,
  TriggerMenuGroupLabel,
  TriggerMenuHint,
  TriggerMenuItem,
  TriggerMenuItemIcon,
  TriggerMenuList,
  TriggerMenuSeparator,
  TriggerMenuStatus,
  type TriggerDefinition,
  type TriggerMenuDataItem,
} from "@ui-sdk/react/trigger-menu"
import { useState, type ComponentProps, type ReactNode } from "react"
import { FloatingField, type FieldShared } from "@/components/ily2a/input"
import { cn } from "@/lib/utils"

export { toLabel, toText } from "@ui-sdk/react/token-input"

// The middle of the first line, as in the Textarea: 12px above it and half its 24px.
const FIRST_LINE = 24

export type MentionValue = TokenInputValue

/** A suggestion. A plain string is its own value and label. */
export type MentionItem = TriggerMenuDataItem & {
  /** A second line, like a role or a path. */
  description?: string
  /** Before the label, like an Avatar or an icon. */
  icon?: ReactNode
}

export type MentionEntry =
  | string
  | MentionItem
  | { type: "group"; label?: string; items: (string | MentionItem)[] }
  | { type: "separator" }

export type MentionTrigger = Omit<TriggerDefinition, "items"> & {
  /** The suggestions, or a function that loads them for what's typed after the character. */
  items?: MentionEntry[] | ((query: string, context: { signal: AbortSignal }) => Promise<MentionEntry[]> | MentionEntry[])
}

const EDITOR = [
  "block max-h-80 min-h-30 w-full overflow-y-auto rounded-lg bg-(--field) px-3.5 text-base leading-normal text-foreground outline-none focus-visible:outline-hidden [scrollbar-width:thin]",
  // See-through borders stand in for the space above and below, as in the Textarea: text scrolls out of sight under
  // them, so it never runs into the floated label. High Contrast paints borders, so there they take the page's colour.
  "border-y-[12px] border-transparent forced-colors:border-[Canvas] whitespace-pre-wrap break-words",
  "before:pointer-events-none before:text-muted-foreground data-[empty]:focus:before:content-[attr(aria-placeholder)]",
  "data-[disabled]:cursor-not-allowed",
].join(" ")

// Inline, so the lines keep their height. It takes the Tag input's chip.
const TOKEN = [
  "rounded-md border border-(--glass-border) bg-(--glass-bg) px-1.5 font-medium whitespace-nowrap text-foreground transition-[border-color,opacity] duration-200 motion-reduce:transition-none",
  "data-[selected]:border-primary data-[pending]:opacity-60 data-[unresolved]:border-dashed",
  "forced-colors:data-[selected]:forced-color-adjust-none forced-colors:data-[selected]:bg-[Highlight] forced-colors:data-[selected]:text-[HighlightText]",
].join(" ")

const POPUP = cn(
  "z-50 max-h-[min(20rem,var(--available-height))] w-72 max-w-(--available-width) overflow-y-auto overscroll-contain rounded-lg border border-(--field-border) bg-popover p-1 text-popover-foreground shadow-[0_8px_32px_var(--shadow-deep)] outline-none",
  // It unrolls from the line you're typing on, like the Combobox's list from its field.
  "transition-[clip-path,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [clip-path:inset(-40px)] data-ending-style:duration-150",
  "data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-opacity",
  "motion-safe:data-[side=bottom]:data-ending-style:[clip-path:inset(0_0_100%_0)] motion-safe:data-[side=bottom]:data-starting-style:[clip-path:inset(0_0_100%_0)]",
  "motion-safe:data-[side=top]:data-ending-style:[clip-path:inset(100%_0_0_0)] motion-safe:data-[side=top]:data-starting-style:[clip-path:inset(100%_0_0_0)]",
  "aria-busy:[&_[data-slot=trigger-menu-item]]:opacity-60",
)

const ITEM =
  "flex min-h-10 cursor-default items-center gap-3 rounded-md px-2.5 py-2 text-base leading-[1.4] text-foreground outline-none select-none data-[disabled]:opacity-50 data-highlighted:bg-(--item-highlight) data-highlighted:outline-hidden data-highlighted:forced-colors:-outline-offset-2"


const itemOf = (entry: string | MentionItem): MentionItem => (typeof entry === "string" ? { value: entry, label: entry } : entry)

function Suggestion({ entry }: { entry: string | MentionItem }) {
  const { value, label, disabled, keywords, description, icon } = itemOf(entry)
  return (
    <TriggerMenuItem value={value} label={label} disabled={disabled} keywords={keywords} className={ITEM}>
      {icon != null && <TriggerMenuItemIcon className="grid size-6 shrink-0 place-items-center [&_svg]:size-5">{icon}</TriggerMenuItemIcon>}
      <span className="flex min-w-0 flex-col">
        <span className="truncate">{label}</span>
        {description && <span className="truncate text-sm leading-normal text-muted-foreground">{description}</span>}
      </span>
    </TriggerMenuItem>
  )
}

function Suggestions({ items }: { items: MentionEntry[] }) {
  return items.map((entry, index) => {
    if (typeof entry === "string" || !("type" in entry)) return <Suggestion key={itemOf(entry).value} entry={entry} />
    if (entry.type === "separator") return <TriggerMenuSeparator key={`separator-${index}`} className="mx-2.5 my-1 h-px bg-(--glass-border)" />
    return (
      <TriggerMenuGroup key={entry.label ?? `group-${index}`}>
        {entry.label && <TriggerMenuGroupLabel className="px-2.5 pt-2 pb-1 text-xs leading-normal font-medium text-muted-foreground">{entry.label}</TriggerMenuGroupLabel>}
        {entry.items.map((item) => <Suggestion key={itemOf(item).value} entry={item} />)}
      </TriggerMenuGroup>
    )
  })
}

const hasText = (value: MentionValue | undefined) => Boolean(value && toLabel(value) !== "")

export type MentionInputProps = Omit<ComponentProps<typeof TokenInput>, "children" | "renderToken"> &
  FieldShared & {
    /** The characters that bring up suggestions, like @ for people, / for commands and # for channels. */
    triggers: MentionTrigger[]
    /** Shown in the empty field once the label has moved out of its way. */
    placeholder?: string
    /** Shown when nothing matches. Without it, the list closes until something does. */
    empty?: ReactNode
    /** Runs when a suggestion is picked, before it lands in the text. */
    onSelect?: ComponentProps<typeof TriggerMenu>["onSelect"]
  }

/** A text field where @, / or any character you choose brings up suggestions, and a pick lands as a chip. */
export function MentionInput({
  label,
  description,
  error,
  className,
  triggers,
  placeholder,
  empty,
  onSelect,
  disabled,
  value,
  defaultValue,
  onValueChange,
  ...rest
}: MentionInputProps) {
  const [typed, setTyped] = useState(() => hasText(defaultValue))
  const [focused, setFocused] = useState(false)
  // A chip shows the character it came from, so @Inès reads as a person and /status as a command.
  const chars = new Map(triggers.map((trigger) => [trigger.type ?? "mention", trigger.char]))

  return (
    <FloatingField
      label={label}
      description={description}
      error={error}
      className={className}
      disabled={disabled}
      filled={value === undefined ? typed : hasText(value)}
      active={focused}
      labelTop={FIRST_LINE}
      box={(field, decoration) => (
        <div {...field}>
          <TokenInput
            {...rest}
            disabled={disabled}
            value={value}
            defaultValue={defaultValue}
            onValueChange={(next, details) => {
              setTyped(hasText(next))
              onValueChange?.(next, details)
            }}
            renderToken={(token) => (
              <TokenInputToken className={TOKEN}>
                {/* Seen, not heard: UI SDK reads the chip as its label and its kind, "Kofi Mensah mention". */}
                <span aria-hidden="true" className="text-muted-foreground">
                  {chars.get(token.type)}
                </span>
                {token.label}
              </TokenInputToken>
            )}
          >
            <TokenInputEditor placeholder={placeholder} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} className={EDITOR} />
            <TriggerMenu triggers={triggers as TriggerDefinition[]} onSelect={onSelect}>
              <TriggerMenuStatus className="sr-only" />
              <TriggerMenuHint className="pointer-events-none text-muted-foreground" />
              <TriggerMenuContent sideOffset={6} className={POPUP}>
                {empty != null && (
                  <TriggerMenuEmpty className="text-sm leading-normal text-muted-foreground data-[empty]:px-2.5 data-[empty]:py-2">{empty}</TriggerMenuEmpty>
                )}
                <TriggerMenuList>{(state) => <Suggestions items={state.items as MentionEntry[]} />}</TriggerMenuList>
              </TriggerMenuContent>
            </TriggerMenu>
          </TokenInput>
          {decoration}
        </div>
      )}
    />
  )
}
