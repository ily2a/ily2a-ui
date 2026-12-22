"use client"

import { Input as SdkInput, InputGroup as SdkInputGroup } from "@ui-sdk/react/input"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

// The ring follows the text field only, so a button in the frame keeps a ring of its own.
const FRAME = [
  "flex h-14 w-full items-center rounded-lg border border-(--field-border) bg-(--field) text-foreground",
  "has-[input:focus-visible]:border-(--field-border-focus)",
  "has-[input:focus-visible]:[&_[data-slot=input-group-button]]:border-(--field-border-focus)",
  "has-[input[aria-invalid=true]]:border-destructive",
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
].join(" ")

/** A field with text or a button in the same frame. The extra text is not part of the value. */
export function InputGroup({ className, ...props }: ComponentProps<typeof SdkInputGroup>) {
  return <SdkInputGroup {...props} className={cn(FRAME, className)} />
}

export function InputGroupAddon({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-addon"
      {...props}
      className={cn("shrink-0 px-3.5 text-sm text-muted-foreground select-none", className)}
    />
  )
}

export function InputGroupInput({ className, ...props }: ComponentProps<typeof SdkInput>) {
  return (
    <SdkInput
      {...props}
      className={cn(
        "h-full w-full min-w-0 flex-1 bg-transparent px-3.5 text-base leading-normal text-foreground outline-none",
        "placeholder:text-muted-foreground disabled:cursor-not-allowed",
        "[[data-slot=input-group-addon]+&]:ps-0",
        "[&:has(+[data-slot=input-group-addon])]:pe-0 [&:has(+[data-slot=input-group-button])]:pe-0 [&:has(+[data-slot=button])]:pe-0",
        className,
      )}
    />
  )
}

/** A plain button in the frame. It doesn't submit the form unless you give it type="submit". */
export function InputGroupButton({ className, type = "button", ...props }: ComponentProps<"button">) {
  return (
    <button
      type={type}
      data-slot="input-group-button"
      {...props}
      className={cn(
        "h-full shrink-0 border-s border-(--field-border) px-4 text-sm font-medium text-foreground outline-none",
        "focus-visible:outline-hidden focus-visible:forced-colors:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        "[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-primary",
        className,
      )}
    />
  )
}
