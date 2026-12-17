import type { Metadata } from "next"
import { AlphaDemo, ColorFieldDemo, ColorPickerDemo, OklchDemo } from "@/components/demos/color-picker-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "Pick a colour by dragging, or type one. The thumb is a drop of the colour, and swells while you hold it."

export const metadata: Metadata = { title: "Color picker", description: DESCRIPTION }

export default function ColorPickerPage() {
  return (
    <ItemPage
      name="color-picker"
      title="Color picker"
      description={DESCRIPTION}
      lead="Drag in the area and hold. Then pick a preset: the thumbs glide to it. The field reads any CSS colour, so try tomato, then Enter."
      preview={<ColorPickerDemo />}
      previewCode={`<ColorPicker
  label="Brand color"
  defaultValue="mediumpurple"
  presets={["thistle", "mediumpurple", "royalblue", "seagreen"]}
/>`}
      install="It lands in components/ily2a/color-picker.tsx with the Button, the Input and the Popover, and installs UI SDK and Motion for you."
      popup
      usage={`"use client"

import { useState } from "react"
import { ColorField } from "@/components/ily2a/color-picker"

export function AccentColor({ onSave }: { onSave: (color: string) => void }) {
  const [color, setColor] = useState("mediumpurple")
  return (
    <ColorField
      label="Accent color"
      name="accent"
      value={color}
      onValueChange={setColor}
      onValueCommit={onSave}
    />
  )
}`}
      usageLabel="components/accent-color.tsx"
      propsLead={<>Both also take UI SDK&apos;s Color Picker props: name, form, gamut, readOnly, controller, disabled…</>}
      props={[
        { name: "label", type: "string, or ReactNode on ColorField", default: "–", description: "What screen readers call the picker. On ColorField, the floating label." },
        { name: "value, defaultValue", type: "string", default: "black", description: "Any CSS colour. Pass value with onValueChange to control it." },
        { name: "onValueChange", type: "(value, details) => void", default: "–", description: "Runs on every step of a drag." },
        { name: "onValueCommit", type: "(value, details) => void", default: "–", description: "Runs once, when the drag, the key press or the typing ends. Save here." },
        { name: "presets", type: "(string | { label, value })[]", default: "–", description: "Colours to pick in one press." },
        { name: "alpha", type: "boolean", default: "false", description: "Adds a slider for how see-through it is. Without it, typed colours have to be solid." },
        { name: "space", type: '"hsv" | "hsl" | "oklch"', default: '"hsv"', description: "The colours the area moves through." },
        { name: "format", type: '"hex" | "srgb" | "hsl" | "oklch"…', default: "hex in hsv, else the space", description: "How the value is written." },
        { name: "inputLabel", type: "ReactNode", default: '"Color"', description: "ColorPicker only: the label of the field under it." },
        { name: "description, error", type: "ReactNode", default: "–", description: "ColorField only: a line under the field, and your own error." },
        { name: "areaLabel, hueLabel, alphaLabel, dropperLabel, presetsLabel, buttonLabel", type: "string", default: "English", description: "The names of its parts. buttonLabel is ColorField's swatch." },
      ]}
      a11y={
        <>
          <li>Arrow keys move each thumb, and Shift moves ten times as far. Page Up and Page Down move a tenth of the way, Home and End go to the ends.</li>
          <li>The presets are one tab stop. Arrow keys move between them, and Enter picks.</li>
          <li>In the field, Enter or leaving it reads what you typed. Text that isn&apos;t a colour goes back to the last one.</li>
          <li>Screen readers hear the colour&apos;s name, like vivid purple. UI SDK says those names and the area&apos;s values in English; name a preset yourself with a label.</li>
          <li>The eyedropper only shows in browsers that can read the screen, like Chrome and Edge.</li>
          <li>With reduced motion on, the thumbs move at once.</li>
        </>
      }
    >
      <Subsection title="In a form" lead={<><Code>ColorField</Code> is the same picker behind a swatch. Type in the field, or open it.</>}>
        <Preview
          label="Color field example"
          code={
            <CodeBlock
              code={`<ColorField
  label="Accent color"
  name="accent"
  description="Type any CSS color, or open the swatch."
  defaultValue="mediumpurple"
/>`}
              lang="tsx"
              label="color-field.tsx"
            />
          }
        >
          <ColorFieldDemo />
        </Preview>
      </Subsection>
      <Subsection title="See-through colours" lead={<>With <Code>alpha</Code>, a second slider sets how much shows through.</>}>
        <Preview
          label="Alpha example"
          code={<CodeBlock code={`<ColorPicker label="Overlay color" alpha defaultValue="mediumpurple" />`} lang="tsx" label="overlay-color.tsx" />}
        >
          <AlphaDemo />
        </Preview>
      </Subsection>
      <Subsection
        title="OKLCH"
        lead="Two colours with the same lightness look equally bright. The curve is the edge of what a screen can show: drag past it, let go, and the thumb comes back inside."
      >
        <Preview
          label="OKLCH example"
          code={<CodeBlock code={`<ColorPicker label="Accent color" space="oklch" defaultValue="mediumpurple" />`} lang="tsx" label="oklch.tsx" />}
        >
          <OklchDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
