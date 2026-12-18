// What the popups look like once open, for the docs intro's cards: the real
// ones only exist while they're open, on top of the page. Keep their classes
// in step with the components they copy.
import { Button } from "@/registry/button/button"

const STROKE = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const

const Cross = ({ className }: { className: string }) => (
  <svg {...STROKE} className={className}><path d="M19 5L5 19M5 5L19 19" /></svg>
)

const MENU_ITEM = "flex min-h-9 items-center rounded-md px-2.5 py-1.5 text-sm leading-[1.4]"

export function OpenMenu() {
  return (
    <div className="w-48 rounded-lg border border-glass-border bg-popover p-1 text-popover-foreground shadow-[0_8px_32px_var(--shadow-deep)]">
      <p className={`${MENU_ITEM} bg-(--item-highlight)`}>Rename</p>
      <p className={MENU_ITEM}>Duplicate</p>
      <p className={MENU_ITEM}>
        Share
        <svg {...STROKE} className="ml-auto size-4 text-muted-foreground"><path d="M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18" /></svg>
      </p>
      <div className="mx-2.5 my-1 h-px bg-glass-border" />
      <p className={`${MENU_ITEM} text-destructive`}>Delete</p>
    </div>
  )
}

export function OpenContextMenu() {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex h-16 w-48 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">Right-click</div>
      <div className="w-48 rounded-lg border border-glass-border bg-popover p-1 text-popover-foreground shadow-[0_8px_32px_var(--shadow-deep)]">
        <p className={`${MENU_ITEM} bg-(--item-highlight)`}>Back</p>
        <p className={`${MENU_ITEM} opacity-50`}>Forward</p>
        <div className="mx-2.5 my-1 h-px bg-glass-border" />
        <p className={`${MENU_ITEM} text-destructive`}>Delete</p>
      </div>
    </div>
  )
}

export function OpenDrawer() {
  return (
    <div className="relative flex h-44 w-full max-w-56 flex-col gap-2 rounded-l-xl border border-r-0 border-primary bg-surface-blur p-4 pt-7">
      <span aria-hidden="true" className="absolute top-1/2 left-3 h-10 w-1 -translate-y-1/2 rounded-full bg-muted-foreground/50" />
      <p className="text-xl leading-[1.3] font-bold tracking-[-0.01em]">Filters</p>
      <p className="text-sm leading-normal text-muted-foreground">Drafts and archived.</p>
      <Cross className="absolute top-3 right-3 size-5 text-muted-foreground" />
    </div>
  )
}

export function OpenDialog() {
  return (
    <div className="relative flex w-full max-w-64 flex-col gap-5 rounded-xl border border-primary bg-surface-blur p-6">
      <p className="text-xl leading-[1.3] font-bold tracking-[-0.01em]">Leave the team?</p>
      <p className="-mt-3 text-sm leading-normal text-muted-foreground">You need an invite to come back.</p>
      <div className="flex justify-end gap-3">
        <Button variant="glass">Stay</Button>
        <Button>Leave</Button>
      </div>
      <Cross className="absolute top-7 right-6 size-5 text-muted-foreground" />
    </div>
  )
}

const COMMAND_ITEM = "flex min-h-11 items-center rounded-md px-3 py-2 text-sm leading-[1.4]"

export function OpenCommandMenu() {
  return (
    <div className="w-full max-w-64 overflow-hidden rounded-xl border border-primary bg-surface-blur">
      <div className="flex h-14 items-center gap-3 border-b border-glass-border px-4.5 text-muted-foreground">
        <svg {...STROKE} className="size-5">
          <path d="M17 17L21 21" />
          <path d="M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z" />
        </svg>
        <span>Search…</span>
      </div>
      <div className="p-2">
        <p className={`${COMMAND_ITEM} bg-(--item-highlight)`}>New note</p>
        <p className={COMMAND_ITEM}>Settings</p>
      </div>
    </div>
  )
}

export function OpenToast() {
  return (
    <div className="flex w-full max-w-64 items-start gap-3 rounded-xl border border-primary bg-popover py-3.5 pr-3.5 pl-4 shadow-[0_8px_32px_var(--shadow-deep)]">
      <svg {...STROKE} strokeWidth={1.8} className="mt-0.5 size-5 text-primary"><path d="M2.667 14.667L7.333 19.333L21.333 4.667" /></svg>
      <p className="flex-1 leading-normal font-medium">Message sent</p>
      <Cross className="mt-0.75 size-4.5 text-muted-foreground" />
    </div>
  )
}

export function OpenCursor() {
  return (
    <div className="flex h-9 items-center rounded-control border border-(--cursor-border) bg-(--cursor) px-3.5 text-sm font-medium tracking-[0.02em] whitespace-nowrap shadow-[inset_0_1px_0_0_var(--glass-border),inset_0_-1px_0_0_var(--glass-bg)]">
      View project
    </div>
  )
}

export function OpenAlertDialog() {
  return (
    <div className="flex w-full max-w-64 flex-col gap-5 rounded-xl border border-primary bg-surface-blur p-6">
      <p className="text-xl leading-[1.3] font-bold tracking-[-0.01em]">Delete this project?</p>
      <p className="-mt-3 text-sm leading-normal text-muted-foreground">There&apos;s no undo.</p>
      <div className="flex justify-end gap-3">
        <Button variant="glass">Keep it</Button>
        <Button variant="destructive">Delete</Button>
      </div>
    </div>
  )
}

export function OpenPopover() {
  return (
    <div className="flex w-full max-w-64 flex-col gap-4 rounded-xl border border-glass-border bg-popover p-4 text-popover-foreground shadow-[0_8px_32px_var(--shadow-deep)]">
      <p className="text-base leading-[1.3] font-bold tracking-[-0.01em]">Invite somebody</p>
      <p className="-mt-3 text-sm leading-normal text-muted-foreground">They get a link by email.</p>
      <Button size="sm">Send it</Button>
    </div>
  )
}

export function OpenHoverCard() {
  return (
    <div className="flex w-full max-w-64 flex-col gap-3 rounded-xl border border-glass-border bg-surface-blur p-4 shadow-[inset_0_1px_0_var(--glass-highlight),inset_0_-1px_0_var(--glass-shade),0_8px_32px_var(--shadow-deep)] backdrop-blur-[32px] backdrop-saturate-[1.8]">
      <p className="text-base leading-[1.2] font-bold">ui.ily2a.net</p>
      <p className="text-sm leading-normal text-muted-foreground">The components copy into your project.</p>
    </div>
  )
}

export function OpenTooltip() {
  return (
    <div className="flex items-center rounded-lg border border-glass-border bg-surface-blur px-2.5 py-1.5 text-sm leading-[1.4] font-medium shadow-[0_8px_32px_var(--shadow-deep)]">
      Underline
      <span className="ml-2.5 text-xs text-muted-foreground">⌘U</span>
    </div>
  )
}
