"use client"

import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@ui-sdk/react/field"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

export type FieldsetProps = Omit<ComponentProps<typeof FieldSet>, "className" | "children"> & {
  /** Names the set, like "Address". Screen readers read it as focus enters. */
  legend: ReactNode
  /** A line under the legend, read with it. */
  description?: ReactNode
  className?: string
  children?: ReactNode
}

/** Fields that belong together, under one name. disabled turns them all off, and leaves them out of the form. */
export function Fieldset({ legend, description, className, children, ...props }: FieldsetProps) {
  return (
    <FieldSet {...props} className={cn("@container/fieldset min-w-0", className)}>
      {/* The legend stays the set's first child: that's what names it before scripts run. */}
      <FieldLegend className={cn("text-base leading-normal font-medium text-foreground data-[disabled]:opacity-50", description ? "mb-1.5" : "mb-5")}>
        {legend}
      </FieldLegend>
      {description && (
        <FieldDescription className="mb-5 block text-sm leading-normal text-muted-foreground data-[disabled]:opacity-50">{description}</FieldDescription>
      )}
      <FieldGroup className="flex flex-col gap-5">{children}</FieldGroup>
    </FieldSet>
  )
}

/** Fields side by side, like a city and its postcode. They stack where the set is narrow. */
export function FieldsetRow({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="fieldset-row" {...props} className={cn("grid gap-5 @md/fieldset:auto-cols-fr @md/fieldset:grid-flow-col", className)} />
}
