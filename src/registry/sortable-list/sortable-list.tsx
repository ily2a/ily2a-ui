"use client"

import {
  createChange,
  createReorder,
  createRovingFocus,
  definePrimitive,
  elements,
  reorderMessage,
  type ChangeDetails,
  type ReorderDraft,
  type ReorderMessage,
  type ReorderReason,
} from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"
import { Fragment, type ComponentProps, type ReactNode } from "react"
import { flushSync } from "react-dom"
import { cn } from "@/lib/utils"

type SortableListOptions = {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], details: ChangeDetails<ReorderReason>) => void
  message?: (message: ReorderMessage) => string
}

// Each step shows at once, so the others glide from where they were to where they are now.
// The item a pointer drags follows the pointer, and glides from under it when it drops.
function glide(list: () => { key: string; el: HTMLElement }[], commit: () => void) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    commit()
    return
  }
  const before = new Map(list().map(({ key, el }) => [key, el.getBoundingClientRect()]))
  flushSync(commit)
  const items = list().filter(({ el }) => !el.hasAttribute("data-dragging"))
  for (const { el } of items) el.getAnimations().find(({ id }) => id === "glide")?.cancel()
  const after = items.map(({ el }) => el.getBoundingClientRect())
  items.forEach(({ key, el }, index) => {
    const from = before.get(key)
    const x = from ? from.x - after[index]!.x : 0
    const y = from ? from.y - after[index]!.y : 0
    if (x || y) el.animate({ transform: [`translate(${x}px, ${y}px)`, "none"] }, { id: "glide", duration: 200, easing: "cubic-bezier(0.23, 1, 0.32, 1)" })
  })
}

const sortableList = definePrimitive({
  name: "sortable-list",
  options: { value: "list", defaultValue: "list", onValueChange: "callback", message: "value" },
  controlled: ["value"],
  state: (options: SortableListOptions) => ({
    value: options.value ?? options.defaultValue ?? [],
    focused: null as string | null,
    moving: null as ReorderDraft | null,
  }),
  sync: (options) => (options.value === undefined ? {} : { value: options.value }),
  api: (context) => {
    const change = createChange(context)
    const reorder = createReorder(context, {
      slot: "item",
      key: "value",
      draft: "moving",
      set: (value, details) => change("value", value, details),
      message: (message) => context.options().message?.(message) ?? reorderMessage(message),
      step: (commit) => glide(() => elements(context, "item"), commit),
    })
    return {
      roving: createRovingFocus(context, { slot: "item", key: "focused" }),
      reorder,
      /** Moves an item to a place, counting from 0, as a Move to top button would. */
      move: (key: string, index: number) => reorder.move(key, index),
    }
  },
  slots: (slot) => ({
    root: slot<object, { order: string[] }>({
      role: "listbox",
      keys: { none: "Each item takes its own keys." },
      state: (state, { api }) => ({ order: api.reorder.order(state) }),
      attrs: () => ({ "aria-roledescription": "sortable list" }),
    }),
    item: slot<{ value: string }>({
      role: "option",
      focus: "roving",
      press: { none: "A press does nothing: Space and Enter pick it up in keydown, and a pointer drags it." },
      props: { value: "string" },
      attrs: (state, part) => ({
        "aria-roledescription": "sortable item",
        "aria-selected": String(part.api.reorder.moving(state, part.key)),
        "aria-describedby": `${part.id}-help`,
        tabindex: part.api.roving.tabIndex(state, part),
        "data-dragging": part.api.reorder.dragging(state, part.key) ? "" : undefined,
      }),
      on: {
        keydown: (event, { el, api, key }) => {
          if (!api.reorder.keydown(event, key) && el) api.roving.keydown(event, el)
        },
        pointerdown: (event, { api, key }) => api.reorder.pointerdown(event, key),
      },
      bind: (el, part) => {
        const cleanups = [part.api.roving.bind(el, part), part.api.reorder.bind(el, part)]
        return () => cleanups.forEach((cleanup) => cleanup())
      },
    }),
    help: slot({
      attrs: (_state, part) => ({ id: `${part.id}-help`, hidden: "" }),
    }),
  }),
  agent: { actions: ["move"] },
})

const parts = createParts(sortableList, { root: "div", item: "div", help: "span" })

export interface SortableListProps extends Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange"> {
  /** The items' keys, in order. With onValueChange, the list follows it. */
  value?: string[]
  /** The order it starts in, when you don't keep it yourself. */
  defaultValue?: string[]
  /** The new order, once an item drops. details.reason is "drag", "move-key" or "imperative". */
  onValueChange?: (value: string[], details: ChangeDetails<ReorderReason>) => void
  /** Renders an item from its key, a SortableItem, in the order on screen. */
  children: (key: string) => ReactNode
  /** Tells screen readers how to move an item. In English unless you write your own. */
  instructions?: string
  /** What screen readers hear as an item is picked up, moves, and drops. In English unless you write your own. */
  message?: (message: ReorderMessage) => string
}

/** A list you put in order: drag an item, or pick it up with Space and move it with the arrow keys. The others glide out of its way. */
export function SortableList({
  children,
  instructions = "Space or Enter picks it up, the arrow keys move it, and Space or Enter drops it. Escape puts it back.",
  className,
  ...props
}: SortableListProps) {
  return (
    <parts.Root {...props} className={cn("flex flex-col gap-1.5", className)}>
      {({ order }) => (
        <>
          {order.map((key) => (
            <Fragment key={key}>{children(key)}</Fragment>
          ))}
          <parts.Help>{instructions}</parts.Help>
        </>
      )}
    </parts.Root>
  )
}

export interface SortableItemProps extends Omit<ComponentProps<"div">, "children"> {
  /** Its key in the list's value. */
  value: string
  children?: ReactNode
}

// A picked-up item lifts: the row highlight over its card, so it stays solid as it passes the others, and a deep shadow.
// High Contrast drops shadows, so a bar in the system's Highlight marks it there.
const ITEM = [
  "group/item relative flex min-h-11 cursor-grab touch-none items-center gap-3 rounded-xl border border-(--glass-border) bg-card px-3 py-2 text-start text-sm leading-[1.4] text-foreground select-none",
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
  "aria-selected:shadow-[inset_0_0_0_100vmax_var(--item-highlight),0_8px_32px_var(--shadow-deep)]",
  "data-[dragging]:z-10 data-[dragging]:cursor-grabbing data-[dragging]:[translate:var(--drag-x,0)_var(--drag-y,0)]",
  "forced-colors:aria-selected:after:absolute forced-colors:aria-selected:after:inset-y-2 forced-colors:aria-selected:after:start-1 forced-colors:aria-selected:after:w-0.5 forced-colors:aria-selected:after:rounded-full forced-colors:aria-selected:after:bg-[Highlight] forced-colors:aria-selected:after:forced-color-adjust-none",
].join(" ")

/** One item: a grip, then what you put in it. The whole row drags. */
export function SortableItem({ value, className, children, ...props }: SortableItemProps) {
  return (
    <parts.Item value={value} {...props} className={cn(ITEM, className)}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        // An SVG keeps its own colours in High Contrast, so the grip takes the system's text colour there.
        className="size-4 shrink-0 text-muted-foreground [@media(any-hover:hover)_and_(any-pointer:fine)]:group-hover/item:text-foreground group-aria-selected/item:text-foreground forced-colors:stroke-[CanvasText]"
      >
        <path d="M16 6C16 6.55228 15.5523 7 15 7C14.4477 7 14 6.55228 14 6C14 5.44772 14.4477 5 15 5C15.5523 5 16 5.44772 16 6Z" />
        <path d="M10 6C10 6.55228 9.55228 7 9 7C8.44772 7 8 6.55228 8 6C8 5.44772 8.44772 5 9 5C9.55228 5 10 5.44772 10 6Z" />
        <path d="M16 18C16 18.5523 15.5523 19 15 19C14.4477 19 14 18.5523 14 18C14 17.4477 14.4477 17 15 17C15.5523 17 16 17.4477 16 18Z" />
        <path d="M16 12C16 12.5523 15.5523 13 15 13C14.4477 13 14 12.5523 14 12C14 11.4477 14.4477 11 15 11C15.5523 11 16 11.4477 16 12Z" />
        <path d="M10 18C10 18.5523 9.55228 19 9 19C8.44772 19 8 18.5523 8 18C8 17.4477 8.44772 17 9 17C9.55228 17 10 17.4477 10 18Z" />
        <path d="M10 12C10 12.5523 9.55228 13 9 13C8.44772 13 8 12.5523 8 12C8 11.4477 8.44772 11 9 11C9.55228 11 10 11.4477 10 12Z" />
      </svg>
      {children}
    </parts.Item>
  )
}
