"use client"

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import type { ComponentProps, ReactNode } from "react"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ily2a/hover-card"
import { cn } from "@/lib/utils"

const EASE = "duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"

export interface Source {
  title: string
  /** The page. Only http and https addresses, or one on your site, become a link. */
  href: string
  /** A line from the page, or about it. */
  description?: string
  /** Who published it. The address's domain unless you set it. */
  site?: string
}

// A model wrote these, so an address can be anything: javascript: never becomes a link.
function read({ href, site }: Source) {
  try {
    const { protocol, hostname } = new URL(href, "https://here.invalid")
    const safe = protocol === "https:" || protocol === "http:"
    return { safe, from: site ?? (safe && hostname !== "here.invalid" ? hostname.replace(/^www\./, "") : "") }
  } catch {
    return { safe: false, from: site ?? "" }
  }
}

const NUMBER = "rounded-md bg-(--message) px-1.5 py-0.5 text-xs leading-none font-medium text-foreground tabular-nums"

export type SourceLinkProps = Omit<ComponentProps<typeof HoverCardTrigger>, "href" | "children" | "className"> & {
  /** Its number in the list. */
  number: number
  source: Source
  /** What screen readers hear. */
  label?: string
  className?: string
}

/** A number in the text that goes to its source, with a preview on hover and focus. */
export function SourceLink({ number, source, label = `Source ${number}: ${source.title}`, className, ...props }: SourceLinkProps) {
  const { safe, from } = read(source)
  if (!safe) return <span className={cn(NUMBER, "ms-0.5", className)}>{number}</span>
  return (
    <HoverCard>
      <HoverCardTrigger
        target="_blank"
        rel="noreferrer"
        {...props}
        href={source.href}
        aria-label={label}
        className={cn(
          NUMBER,
          // Bigger to press than it looks. As text, not a box, it never starts a line alone.
          "relative ms-0.5 no-underline after:absolute after:-inset-x-0.5 after:-inset-y-1.5",
          "[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:bg-primary [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-primary-foreground",
          "data-[open]:bg-primary data-[open]:text-primary-foreground",
          className,
        )}
      >
        {number}
      </HoverCardTrigger>
      <HoverCardContent className="w-72 gap-1.5 text-sm leading-normal font-normal whitespace-normal">
        {from && <span className="truncate text-xs leading-normal text-muted-foreground">{from}</span>}
        <span className="text-base leading-[1.3] font-bold text-pretty wrap-anywhere">{source.title}</span>
        {source.description && <span className="line-clamp-4 text-pretty text-muted-foreground">{source.description}</span>}
      </HoverCardContent>
    </HoverCard>
  )
}

export type CitedTextProps = Omit<ComponentProps<"span">, "children"> & {
  /** The answer, with [1] where the first source belongs. */
  children: string
  sources: Source[]
}

/** An answer whose [1] and [2] become links to its sources. */
export function CitedText({ children, sources, className, ...props }: CitedTextProps) {
  // While the answer is being written, "[1" is half a number: it waits for the rest.
  // Then three at a time: the text, the space before a number, the number.
  const parts = children.replace(/\s*\[\d*$/, "").split(/([ \t]*)\[(\d+)\]/)
  return (
    <span {...props} data-slot="cited-text" className={cn("wrap-anywhere whitespace-pre-wrap", className)}>
      {parts.map((part, index) => {
        if (index % 3 === 0) return part
        if (index % 3 === 1) return null
        const number = Number(part)
        const source = sources[number - 1]
        // One it doesn't have, or doesn't have yet, stays as it was written.
        return source ? <SourceLink key={index} number={number} source={source} /> : `${parts[index - 1]}[${part}]`
      })}
    </span>
  )
}

export type SourceListProps = Omit<ComponentProps<typeof Collapsible>, "className" | "title" | "children" | "render"> & {
  sources: Source[]
  /** The line it folds into. */
  title?: ReactNode
  className?: string
}

/** Every source under the answer, folded into one line. On a touch screen, where nothing hovers, this is where they're read. */
export function SourceList({ sources, title = sources.length === 1 ? "1 source" : `${sources.length} sources`, className, ...props }: SourceListProps) {
  if (sources.length === 0) return null
  return (
    <Collapsible {...props} data-sources="" className={cn("flex w-full flex-col items-start text-sm leading-normal", className)}>
      <CollapsibleTrigger
        className={cn(
          "group/trigger relative flex max-w-full cursor-pointer items-center gap-2 rounded-sm py-0.5 text-start font-medium text-muted-foreground outline-none transition-colors",
          "after:absolute after:-inset-x-2 after:-inset-y-2.5 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
          "[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground",
          EASE,
        )}
      >
        <span className="min-w-0 truncate">{title}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={cn("size-4 shrink-0 transition-[rotate] group-data-[open]/trigger:rotate-180", EASE)}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5.99977 9.00005L11.9998 15L17.9998 9" />
        </svg>
      </CollapsibleTrigger>
      <CollapsiblePanel
        className={cn(
          "h-(--collapsible-panel-height) w-full overflow-hidden transition-[height,opacity]",
          "data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0",
          EASE,
        )}
      >
        {/* Safari drops the list's role along with its bullets. */}
        <ol role="list" className="flex flex-col pt-2">
          {sources.map((source, index) => {
            const { safe, from } = read(source)
            const words = (
              <>
                <span className={cn(NUMBER, "mt-0.5 shrink-0")}>{index + 1}</span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-foreground wrap-anywhere [@media(any-hover:hover)_and_(any-pointer:fine)]:group-hover/source:underline">{source.title}</span>
                  {from && <span className="truncate text-xs leading-normal text-muted-foreground">{from}</span>}
                </span>
              </>
            )
            const row = "group/source flex items-start gap-3 rounded-lg py-1.5"
            return (
              <li key={index}>
                {safe ? (
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(row, "outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:forced-colors:-outline-offset-2")}
                  >
                    {words}
                  </a>
                ) : (
                  <span className={row}>{words}</span>
                )}
              </li>
            )
          })}
        </ol>
      </CollapsiblePanel>
    </Collapsible>
  )
}
