"use client"

import { Slider } from "@/registry/slider/slider"

const hours = (value: number) => `${value} h`

// A function can't be passed from a server page, so this one lives here.
export function SleepSlider({ className }: { className?: string }) {
  return <Slider label="Sleep" defaultValue={7} max={12} step={0.5} format={hours} className={className} />
}
