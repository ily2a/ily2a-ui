"use client"

import { Button } from "@/registry/button/button"
import { Toggle, ToggleGroup } from "@/registry/toggle/toggle"
import { Tooltip, TooltipGroup } from "@/registry/tooltip/tooltip"

const STROKE = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const

// Hugeicons: text-bold, text-italic, text-underline.
const FORMATS = [
  { name: "Bold", shortcut: "mod+b", path: "M5 6C5 4.58579 5 3.87868 5.43934 3.43934C5.87868 3 6.58579 3 8 3H12.5789C15.0206 3 17 5.01472 17 7.5C17 9.98528 15.0206 12 12.5789 12H5V6ZM12.4286 12H13.6667C16.0599 12 18 14.0147 18 16.5C18 18.9853 16.0599 21 13.6667 21H8C6.58579 21 5.87868 21 5.43934 20.5607C5 20.1213 5 19.4142 5 18V12" },
  { name: "Italic", shortcut: "mod+i", path: "M12 4H19M8 20L16 4M5 20H12" },
  { name: "Underline", shortcut: "mod+u", path: "M5.5 3V11.5C5.5 15.0899 8.41015 18 12 18C15.5899 18 18.5 15.0899 18.5 11.5V3M3 21H21" },
]

export function TooltipDemo() {
  return (
    <TooltipGroup type="label">
      <ToggleGroup multiple aria-label="Text style">
        {FORMATS.map(({ name, shortcut, path }) => (
          <Tooltip key={name} label={name} shortcut={shortcut}>
            <Toggle value={name} aria-label={name}>
              <svg {...STROKE}><path d={path} /></svg>
            </Toggle>
          </Tooltip>
        ))}
      </ToggleGroup>
    </TooltipGroup>
  )
}

export function SingleTooltipDemo() {
  return (
    <Tooltip label="Anyone with the link can look." side="right">
      <Button variant="glass">Share</Button>
    </Tooltip>
  )
}
