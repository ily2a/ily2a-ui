import { ScrollArea } from "@/registry/scroll-area/scroll-area"
import { cn } from "@/lib/utils"

const NOTES = [
  ["v1.12", "The thumb stays while there's more to read."],
  ["v1.11", "Focus returns to the button that opened a dialog."],
  ["v1.10", "A date field keeps its month when the language changes."],
  ["v1.9", "Menus open on the down arrow and skip what's disabled."],
  ["v1.8", "Toasts wait while the window is in the background."],
  ["v1.7", "A slider stops at the end instead of running past it."],
]

/** A short list, taller than its box, so the thumb has somewhere to go. */
export function ScrollAreaDemo({ className }: { className?: string }) {
  return (
    <ScrollArea label="Release notes" className={cn("h-48 w-full max-w-72", className)}>
      <ul role="list" className="flex flex-col gap-4 p-4">
        {NOTES.map(([version, text]) => (
          <li key={version} className="flex flex-col gap-1">
            <p className="text-sm font-medium text-foreground">{version}</p>
            <p className="text-sm leading-normal text-muted-foreground">{text}</p>
          </li>
        ))}
      </ul>
    </ScrollArea>
  )
}

const MONTHS = [
  ["January", "€4,280"],
  ["February", "€3,960"],
  ["March", "€5,120"],
  ["April", "€2,740"],
  ["May", "€4,610"],
  ["June", "€5,380"],
]

/** A row wider than its box. */
export function ScrollAreaRowDemo() {
  return (
    <ScrollArea label="Income by month" axes="horizontal" className="w-full max-w-sm rounded-xl border border-(--glass-border)">
      <ul role="list" className="flex gap-3 p-4">
        {MONTHS.map(([month, total]) => (
          <li key={month} className="flex w-32 flex-col gap-1 rounded-lg border border-(--glass-border) px-4 py-3">
            <p className="text-sm text-muted-foreground">{month}</p>
            <p className="text-base font-medium text-foreground tabular-nums">{total}</p>
          </li>
        ))}
      </ul>
    </ScrollArea>
  )
}

const LOG = `$ npx shadcn add @ily2a/scroll-area
✔ Checking registry.
✔ Installing dependencies: @ui-sdk/react@0.1.0-beta.26, @ui-sdk/core@0.1.0-beta.26
✔ Created 1 file:
  - src/components/ily2a/scroll-area.tsx
✔ Updating src/app/globals.css
$ npm run build
✔ Compiled successfully
✔ Finished TypeScript
✔ Collecting page data
✔ Generating static pages (12/12)`

/** Lines too long and too many for the box. */
export function ScrollAreaBothDemo() {
  return (
    <ScrollArea label="Build log" axes="both" className="h-48 w-full max-w-sm rounded-xl border border-(--glass-border)">
      <pre className="p-4 font-mono text-sm leading-relaxed text-muted-foreground">{LOG}</pre>
    </ScrollArea>
  )
}
