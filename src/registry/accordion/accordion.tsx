"use client"

import {
  Accordion as SdkAccordion,
  AccordionHeader,
  AccordionItem as SdkAccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/react/accordion"
import { createElement, type ComponentProps, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const EASE = "duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"

export type AccordionProps = Omit<ComponentProps<typeof SdkAccordion>, "className"> & { className?: string }

export function Accordion({ className, ...props }: AccordionProps) {
  return <SdkAccordion {...props} className={cn("w-full", className)} />
}

export type AccordionItemProps = Omit<ComponentProps<typeof SdkAccordionItem>, "className" | "title" | "children"> & {
  /** The row that opens and closes. */
  title: ReactNode
  /** The heading level of the title, to fit your page's outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  className?: string
  children: ReactNode
}

export function AccordionItem({ title, headingLevel = 3, className, children, ...props }: AccordionItemProps) {
  return (
    <SdkAccordionItem {...props} className={cn("border-b border-(--glass-border) last:border-b-0", className)}>
      <AccordionHeader render={createElement(`h${headingLevel}`)}>
        <AccordionTrigger
          className={cn(
            "group flex w-full items-center justify-between gap-4 rounded-lg py-4 text-left text-base leading-[1.4] font-medium text-foreground outline-none",
            "focus-visible:outline-hidden focus-visible:forced-colors:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
          )}
        >
          {title}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className={cn(
              "size-5 shrink-0 text-muted-foreground transition-[rotate,color] group-data-[open]:rotate-180 group-data-[open]:text-primary [@media(any-hover:hover)_and_(any-pointer:fine)]:group-hover:text-foreground",
              EASE,
            )}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
          </svg>
        </AccordionTrigger>
      </AccordionHeader>
      <AccordionPanel
        className={cn(
          "h-(--accordion-panel-height) overflow-hidden text-base leading-normal text-muted-foreground transition-[height,opacity]",
          "data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0",
          EASE,
        )}
      >
        <div className="pb-5">{children}</div>
      </AccordionPanel>
    </SdkAccordionItem>
  )
}
