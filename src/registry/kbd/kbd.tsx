"use client"

import { useEffect, useState, useSyncExternalStore, type ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** What's on the cap, and what a screen reader says. */
type Cap = readonly [face: string, name: string]

const CAPS: Record<string, Cap> = {
  enter: ["↵", "Enter"],
  escape: ["Esc", "Escape"],
  backspace: ["⌫", "Backspace"],
  tab: ["Tab", "Tab"],
  space: ["Space", "Space"],
  arrowup: ["↑", "Up arrow"],
  arrowdown: ["↓", "Down arrow"],
  arrowleft: ["←", "Left arrow"],
  arrowright: ["→", "Right arrow"],
}
const MAC: Record<string, Cap> = { meta: ["⌘", "Command"], control: ["⌃", "Control"], alt: ["⌥", "Option"], shift: ["⇧", "Shift"] }
const OTHER: Record<string, Cap> = { meta: ["Win", "Windows"], control: ["Ctrl", "Control"], alt: ["Alt", "Alt"], shift: ["Shift", "Shift"] }

const ALIASES: Record<string, string> = { ctrl: "control", cmd: "meta", option: "alt", esc: "escape", up: "arrowup", down: "arrowdown", left: "arrowleft", right: "arrowright" }
const MODIFIERS = new Set(["meta", "control", "alt", "shift"])

const isMac = () => /mac|iphone|ipad/i.test(navigator.platform)
const never = () => () => {}

/** The key an event is about, as it's written in `keys`. */
function keyOf({ key, code }: KeyboardEvent) {
  if (key === " ") return "space"
  // Option on a Mac types another character: fall back on where the key is.
  if (key.length === 1 && !/[a-z0-9]/i.test(key)) return /^(?:Key|Digit)(.)$/.exec(code)?.[1]?.toLowerCase() ?? key
  return key.toLowerCase()
}

const isTyping = ({ target }: KeyboardEvent) =>
  target instanceof HTMLElement && (target.isContentEditable || target.matches("input, textarea, select"))

function useHeld(listen: boolean) {
  const [held, setHeld] = useState<ReadonlySet<string>>(new Set())

  useEffect(() => {
    if (!listen) return
    const clear = () => setHeld((keys) => (keys.size ? new Set() : keys))
    const down = (event: KeyboardEvent) => {
      // Autofill sends one with no key.
      if (!event.key || event.repeat) return
      const key = keyOf(event)
      const plain = !event.metaKey && !event.ctrlKey && !event.altKey
      if (plain && key.length === 1 && isTyping(event)) return
      setHeld((keys) => new Set(keys).add(key))
    }
    const up = (event: KeyboardEvent) => {
      if (!event.key) return
      const key = keyOf(event)
      // A Mac never says that a key held with Command came up.
      if (key === "meta") return clear()
      setHeld((keys) => (keys.has(key) ? new Set([...keys].filter((other) => other !== key)) : keys))
    }
    window.addEventListener("keydown", down, true)
    window.addEventListener("keyup", up, true)
    window.addEventListener("blur", clear)
    return () => {
      window.removeEventListener("keydown", down, true)
      window.removeEventListener("keyup", up, true)
      window.removeEventListener("blur", clear)
      clear()
    }
  }, [listen])

  return held
}

export interface KbdProps extends Omit<ComponentProps<"kbd">, "children"> {
  /** Keys joined with +, like "mod+k". mod is Command on Apple devices and Control elsewhere. */
  keys: string
  /** Whether a cap goes down with the real key. */
  listen?: boolean
}

/** The keys of a shortcut. Press them, and the caps go down too. It shows the shortcut, and doesn't bind it. */
export function Kbd({ keys, listen = true, className, ...props }: KbdProps) {
  // The server can't know the device: it draws Ctrl, and a Mac swaps it once the page is live.
  const mac = useSyncExternalStore(never, isMac, () => false)
  const held = useHeld(listen)

  return (
    <kbd {...props} dir="ltr" data-slot="kbd" className={cn("inline-flex items-center gap-1 align-middle font-sans", className)}>
      {keys.toLowerCase().split("+").map((part) => {
        const key = part === "mod" ? (mac ? "meta" : "control") : (ALIASES[part] ?? part)
        const [face, name] = (MODIFIERS.has(key) ? (mac ? MAC : OTHER)[key] : CAPS[key]) ?? [key.toUpperCase(), key.toUpperCase()]
        return (
          <kbd
            key={part}
            data-slot="kbd-key"
            data-pressed={held.has(key) ? "" : undefined}
            className={cn(
              "inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-(--glass-border) bg-(--glass-bg) px-1.5 font-sans text-xs leading-none font-medium text-muted-foreground shadow-[0_2px_0_var(--glass-border)]",
              "transition-[translate,box-shadow,color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
              "data-pressed:translate-y-0.5 data-pressed:border-primary data-pressed:text-foreground data-pressed:shadow-none data-pressed:duration-50",
              "motion-reduce:transition-none motion-reduce:data-pressed:translate-y-0",
            )}
          >
            <span aria-hidden="true">{face}</span>
            <span className="sr-only">{name}</span>
          </kbd>
        )
      })}
    </kbd>
  )
}
