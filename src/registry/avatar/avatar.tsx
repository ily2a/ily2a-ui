"use client"

import { Avatar as SdkAvatar, AvatarFallback, AvatarImage } from "@ui-sdk/react/avatar"
import { Children, createContext, useContext, type ComponentProps, type ReactNode } from "react"
import { cn } from "@/lib/utils"

export type AvatarSize = "sm" | "default" | "lg"

// 36, 44 and 56px. The group's sums need the size as a variable too.
const sizes: Record<AvatarSize, string> = {
  sm: "size-9 text-xs",
  default: "size-11 text-sm",
  lg: "size-14 text-base",
}
const lengths: Record<AvatarSize, string> = {
  sm: "[--avatar-size:--spacing(9)]",
  default: "[--avatar-size:--spacing(11)]",
  lg: "[--avatar-size:--spacing(14)]",
}

const FACE = [
  "absolute inset-0 grid place-items-center overflow-hidden rounded-full bg-(--avatar) leading-none font-medium text-foreground select-none",
  "after:absolute after:inset-0 after:rounded-full after:border after:border-(--image-outline)",
  // In a group, where the next one bites into it. The mask is twice as wide as the face, so it can slide the bite away.
  "[mask-image:var(--avatar-cut,none)] [mask-size:200%_100%] [mask-position:calc(var(--avatar-size,0px)/-2+var(--avatar-part,0px))_0] [mask-repeat:no-repeat]",
  "transition-[mask-position] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
].join(" ")

// The initials sit in the middle of what shows, and go back to the middle of the face when all of it does.
const INITIALS = "translate-x-(--avatar-shift,0px) transition-[translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"

const Group = createContext<AvatarSize | null>(null)

/** "Ada King Lovelace" gives AL. */
function initials(name: string) {
  const words = name.trim().split(/\s+/)
  const ends = words.length > 1 ? [words[0]!, words.at(-1)!] : words
  return ends.map((word) => [...word][0] ?? "").join("").toUpperCase()
}

export type AvatarProps = Omit<ComponentProps<typeof SdkAvatar>, "className" | "children"> & {
  /** Whose it is. Their initials stand in until the picture loads, or if it doesn't. */
  name: string
  src?: string
  /** What screen readers hear: the name. Pass "" when it's written right beside. */
  alt?: string
  /** 36, 44 or 56px. In a group, the group's. */
  size?: AvatarSize
  className?: string
}

/** Somebody's picture, or their initials. */
export function Avatar({ name, src, alt = name, size = "default", className, ...props }: AvatarProps) {
  const group = useContext(Group)
  return (
    <SdkAvatar
      {...props}
      className={cn(
        "relative inline-flex shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring",
        sizes[group ?? size],
        className,
      )}
    >
      <span className={FACE}>
        {src && <AvatarImage src={src} alt={alt} className="size-full object-cover" />}
        <AvatarFallback className={INITIALS}>
          <span aria-hidden="true">{initials(name)}</span>
          {alt && <span className="sr-only">{alt}</span>}
        </AvatarFallback>
      </span>
    </SdkAvatar>
  )
}

export type AvatarGroupProps = Omit<ComponentProps<"ul">, "children"> & {
  /** The avatars, or each one in a Tooltip. */
  children: ReactNode
  /** How many to show before the rest become a number. One left over is shown: it takes no more room than +1. */
  max?: number
  size?: AvatarSize
  /** What screen readers hear for the number. */
  moreLabel?: (count: number) => string
}

const GROUP = [
  "flex w-fit [--avatar-dir:1] rtl:[--avatar-dir:-1]",
  // Each one laps a quarter of the one before, which is cut back 2px round it. Nothing is painted in the gap, so it works on glass.
  "[&>li]:relative [&>li]:flex [&>li]:rounded-full [&>li:not(:first-child)]:-ms-[calc(var(--avatar-size)/4)]",
  "[&>li:not(:last-child)]:[--avatar-cut:radial-gradient(circle_calc(var(--avatar-size)/2+2px)_at_calc(var(--avatar-size)*(1+0.75*var(--avatar-dir)))_50%,var(--color-clear)_calc(100%-0.5px),black)]",
  "[&>li:not(:last-child)]:[--avatar-shift:calc(var(--avatar-size)/-10*var(--avatar-dir))]",
  // Point at one, or tab to it, and the ones after it step aside until it's whole.
  "[&>li]:transition-[translate] [&>li]:duration-200 [&>li]:ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:[&>li]:transition-none",
  "[--avatar-step:calc((var(--avatar-size)/4+4px)*var(--avatar-dir))]",
  "[@media(any-hover:hover)_and_(any-pointer:fine)]:[&>li:hover]:[--avatar-part:var(--avatar-step)] [&>li:has(:focus-visible)]:[--avatar-part:var(--avatar-step)]",
  "[@media(any-hover:hover)_and_(any-pointer:fine)]:[&>li:hover]:[--avatar-shift:0px]! [&>li:has(:focus-visible)]:[--avatar-shift:0px]!",
  "[@media(any-hover:hover)_and_(any-pointer:fine)]:[&>li:hover~li]:translate-x-(--avatar-step) [&>li:has(:focus-visible)~li]:translate-x-(--avatar-step)",
].join(" ")

/** Avatars that overlap, then a number for the rest. Name it with aria-label. */
export function AvatarGroup({ children, max = Infinity, size = "default", moreLabel = (count) => `and ${count} more`, className, ...props }: AvatarGroupProps) {
  const all = Children.toArray(children)
  const shown = all.length > max + 1 ? all.slice(0, max) : all
  const more = all.length - shown.length
  return (
    <Group value={size}>
      {/* Safari drops the list role from a list without bullets. */}
      <ul role="list" data-slot="avatar-group" {...props} className={cn(GROUP, lengths[size], className)}>
        {shown.map((avatar, index) => (
          <li key={typeof avatar === "object" && "key" in avatar ? avatar.key : index}>{avatar}</li>
        ))}
        {more > 0 && (
          <li>
            <span className={cn("relative inline-flex shrink-0 rounded-full", sizes[size])}>
              <span className={cn(FACE, "text-muted-foreground tabular-nums")}>
                <span aria-hidden="true">+{more}</span>
                <span className="sr-only">{moreLabel(more)}</span>
              </span>
            </span>
          </li>
        )}
      </ul>
    </Group>
  )
}
