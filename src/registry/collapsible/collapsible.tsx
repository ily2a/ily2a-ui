"use client"

import {
  Collapsible as SdkCollapsible,
  CollapsiblePanel as SdkCollapsiblePanel,
  CollapsibleTrigger as SdkCollapsibleTrigger,
} from "@ui-sdk/react/collapsible"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const EASE = "duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"

export function Collapsible({ className, ...props }: ComponentProps<typeof SdkCollapsible>) {
  return <SdkCollapsible {...props} className={cn("w-full border-b border-(--glass-border)", className)} />
}

export function CollapsibleTrigger({ className, children, ...props }: Omit<ComponentProps<typeof SdkCollapsibleTrigger>, "children"> & { children?: ReactNode }) {
  return (
    <SdkCollapsibleTrigger
      {...props}
      className={cn(
        "group flex w-full items-center justify-between gap-4 rounded-lg py-4 text-start text-base leading-[1.4] font-medium text-foreground outline-none",
        "focus-visible:outline-hidden focus-visible:forced-colors:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        className,
      )}
    >
      {children}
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
    </SdkCollapsibleTrigger>
  )
}

export function CollapsiblePanel({ className, children, ...props }: Omit<ComponentProps<typeof SdkCollapsiblePanel>, "children"> & { children?: ReactNode }) {
  return (
    <SdkCollapsiblePanel
      {...props}
      className={cn(
        "h-(--collapsible-panel-height) overflow-hidden text-base leading-normal text-muted-foreground transition-[height,opacity]",
        "data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0",
        EASE,
        className,
      )}
    >
      <div className="pb-5">{children}</div>
    </SdkCollapsiblePanel>
  )
}
