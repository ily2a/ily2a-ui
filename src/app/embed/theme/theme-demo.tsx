"use client"

import { useState, type CSSProperties } from "react"
import { Button } from "@/registry/button/button"
import { Checkbox } from "@/registry/checkbox/checkbox"
import { Slider } from "@/registry/slider/slider"
import { Switch } from "@/registry/switch/switch"
import { CodeDemo } from "@/components/demos/code-demo"

export interface DemoTheme {
  name: string
  swatch: string
  /** The variables this app's theme sets. */
  style: CSSProperties
}

/** One --primary at a time, and every component follows it. */
export function ThemeDemo({ themes }: { themes: DemoTheme[] }) {
  const [picked, setPicked] = useState(themes[0])
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-6 tab:gap-12">
      <fieldset className="flex flex-col items-center gap-3">
        <legend className="sr-only">Primary colour</legend>
        <div className="flex gap-2">
          {themes.map((theme) => (
            <label key={theme.name} className="relative grid size-11 cursor-pointer place-items-center">
              <input
                type="radio"
                name="theme"
                aria-label={theme.name}
                checked={theme === picked}
                onChange={() => setPicked(theme)}
                className="peer absolute inset-0 cursor-pointer appearance-none rounded-full"
              />
              <span aria-hidden="true" className="pointer-events-none absolute inset-1 rounded-full border-2 border-foreground opacity-0 peer-checked:opacity-100" />
              <span aria-hidden="true" style={{ backgroundColor: theme.swatch }} className="pointer-events-none size-6 rounded-full" />
            </label>
          ))}
        </div>
        <p aria-hidden="true" className="text-meta text-muted-foreground">{picked?.name}</p>
      </fieldset>

      {/* Below the swatches, so they keep their own colours. */}
      <div style={picked?.style} className="grid w-full max-w-200 items-center gap-8 tab:grid-cols-2 tab:gap-x-16 tab:gap-y-12">
        <div className="flex flex-wrap gap-3">
          <Button spotlight>Get started</Button>
          <Button variant="dark">Preview</Button>
          <Button variant="glass">Cancel</Button>
        </div>
        <Slider label="Volume" defaultValue={40} />
        {/* Room for the button that comes after the right code. */}
        <div className="min-h-42"><CodeDemo /></div>
        <div className="flex flex-col gap-4">
          <Switch label="Replies" defaultChecked />
          <Switch label="Releases" />
          <Checkbox label="Remember me" defaultChecked />
        </div>
      </div>
    </div>
  )
}
