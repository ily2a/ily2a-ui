"use client"

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@ui-sdk/react/hover-card"
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type Transition } from "motion/react"
import { useEffect, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import type { GitHubActivity } from "./github-activity"

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const COUNT_UP: Transition = { duration: 0.8, ease: EASE_OUT }
const CELL_POP: Transition = { duration: 0.25, ease: EASE_OUT }
// The squares pop in a week at a time, left to right, over 0.5s from 0.1s.
const WAVE = { start: 0.1, span: 0.5 }

const CELL = ["bg-(--contribution-0)", "bg-(--contribution-1)", "bg-(--contribution-2)", "bg-(--contribution-3)", "bg-(--contribution-4)"]

export interface GitHubLinkProps {
  /** The GitHub username, without the @. */
  handle: string
  /** From fetchGitHubActivity. Without it the link has no card. */
  activity: GitHubActivity | null
  /** Defaults to the profile, github.com/<handle>. */
  href?: string
  /** Defaults to GitHub's avatar for the handle. */
  avatarUrl?: string
  /** What screen readers hear after the link text. */
  hint?: string
  /** Milliseconds the pointer rests, or focus stays, before the card opens. */
  delay?: number
  /** Milliseconds before it closes once the pointer leaves. */
  closeDelay?: number
  className?: string
  children: ReactNode
}

export function GitHubLink({
  handle,
  activity,
  href = `https://github.com/${handle}`,
  avatarUrl = `https://github.com/${handle}.png?size=80`,
  hint = ", GitHub profile, opens in a new tab",
  delay = 40,
  closeDelay = 120,
  className,
  children,
}: GitHubLinkProps) {
  const link = {
    href,
    target: "_blank",
    rel: "noopener noreferrer",
    className: cn(
      "rounded-sm font-bold text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      className,
    ),
  }
  const label = (
    <>
      {children}
      <span className="sr-only">{hint}</span>
    </>
  )
  if (!activity) return <a {...link}>{label}</a>

  return (
    <HoverCard delay={delay} closeDelay={closeDelay}>
      <HoverCardTrigger {...link}>{label}</HoverCardTrigger>
      <HoverCardContent
        // A span: the card renders in place, and the link usually sits inside a sentence's <p>.
        render={<span />}
        side="bottom"
        align="start"
        sideOffset={8}
        className={cn(
          "flex origin-(--transform-origin) flex-col gap-3 rounded-xl border border-(--glass-border) bg-(--surface-blur) p-4 shadow-lg backdrop-blur-xl",
          "transition-[opacity,scale,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:duration-120",
          "data-ending-style:scale-97 data-ending-style:opacity-0 data-starting-style:scale-97 data-starting-style:opacity-0",
          "data-[side=bottom]:data-starting-style:-translate-y-2 data-[side=top]:data-starting-style:translate-y-2",
        )}
      >
        <ActivityCard handle={handle} avatarUrl={avatarUrl} activity={activity} />
      </HoverCardContent>
    </HoverCard>
  )
}

const formatCount = (n: number) => Math.round(n).toLocaleString("en-US")

function ActivityCard({ handle, avatarUrl, activity }: { handle: string; avatarUrl: string; activity: GitHubActivity }) {
  const reduced = useReducedMotion()
  const count = useMotionValue(reduced ? activity.total : 0)
  const shown = useTransform(count, formatCount)

  useEffect(() => {
    if (reduced) return
    const controls = animate(count, activity.total, COUNT_UP)
    return () => controls.stop()
  }, [count, activity.total, reduced])

  const cells = activity.weeks.length * 7
  return (
    <>
      <span className="flex items-center gap-3">
        {/* A plain img: the component works outside Next.js. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- next/image only exists in Next.js apps */}
        <img src={avatarUrl} alt="" width={40} height={40} className="size-10 shrink-0 rounded-full outline outline-(--glass-border) -outline-offset-1" />
        <span className="flex flex-col gap-0.5">
          <span className="text-base leading-[1.2] font-bold text-foreground">@{handle}</span>
          <span className="text-sm text-muted-foreground">
            {/* The final number, hidden, holds the width while it counts up. */}
            <span className="inline-grid text-foreground tabular-nums">
              <span className="invisible col-start-1 row-start-1">{formatCount(activity.total)}</span>
              <motion.span className="col-start-1 row-start-1 text-right">{shown}</motion.span>
            </span>{" "}
            contributions in the last year
          </span>
        </span>
      </span>
      {/* The weeks share the card's width, so fewer weeks draw bigger squares. */}
      <span aria-hidden="true" className="grid auto-cols-fr grid-flow-col grid-rows-7 gap-0.75">
        {activity.weeks.flatMap((week, wi) =>
          week.map((level, di) => {
            // A cell is its position (week, weekday) and the grid never reorders.
            const cell = wi * 7 + di
            return level === null ? (
              <span key={cell} className="aspect-square" />
            ) : (
              <motion.span
                key={cell}
                className={cn("aspect-square rounded-xs", CELL[level])}
                initial={reduced ? false : { opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ ...CELL_POP, delay: WAVE.start + (cell / cells) * WAVE.span }}
              />
            )
          }),
        )}
      </span>
    </>
  )
}
