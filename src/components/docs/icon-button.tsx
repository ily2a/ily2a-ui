"use client"

import { Button, type ButtonProps } from "@/registry/button/button"
import { cn } from "@/lib/utils"

// Important: Motion writes the ghost look inline.
export const NO_BOX = "border-0 bg-transparent! shadow-none!"

/** The site's own icon buttons: the icon lights and gives on press, with no box around it. */
export function IconButton({ className, ...props }: Omit<ButtonProps, "variant" | "size" | "press">) {
  return (
    <Button
      variant="ghost"
      size="icon"
      press="scale"
      className={cn(NO_BOX, className as string | undefined)}
      {...props}
    />
  )
}
