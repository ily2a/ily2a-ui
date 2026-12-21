"use client"

import { Separator as SdkSeparator } from "@ui-sdk/react/separator"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

export function Separator({ className, ...props }: ComponentProps<typeof SdkSeparator>) {
  return (
    <SdkSeparator
      {...props}
      className={cn(
        "shrink-0 bg-(--glass-border)",
        "data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full",
        "data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        className,
      )}
    />
  )
}
