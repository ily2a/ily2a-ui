"use client"

import { ColorField, ColorPicker } from "@/registry/color-picker/color-picker"

const PRESETS = ["thistle", "mediumpurple", "slategray", "royalblue", "seagreen", "goldenrod", "tomato"]

export function ColorPickerDemo() {
  return <ColorPicker label="Brand color" defaultValue="mediumpurple" presets={PRESETS} className="max-w-72" />
}

export function ColorFieldDemo() {
  return <ColorField label="Accent color" description="Type any CSS color, or open the swatch." defaultValue="mediumpurple" presets={PRESETS} className="max-w-72" />
}

export function AlphaDemo() {
  return <ColorPicker label="Overlay color" alpha defaultValue="mediumpurple" className="max-w-72" />
}

export function OklchDemo() {
  return <ColorPicker label="Accent color" space="oklch" defaultValue="mediumpurple" className="max-w-80" />
}
