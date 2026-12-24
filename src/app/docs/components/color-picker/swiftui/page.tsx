import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "An area to drag in, its hue, and a field that reads a hex code, on the page or behind a swatch."

export const metadata: Metadata = { title: "Color picker for SwiftUI", description: DESCRIPTION }

export default function ColorPickerSwiftPage() {
  return (
    <SwiftPage
      item="swift-color-field"
      web="/docs/components/color-picker"
      title="Color picker"
      description={DESCRIPTION}
      clip={{ name: "color-picker", label: "The thumb is dragged across the area and swells into a drop of its colour. The hue is dragged next, with its number in the thumb. Then three presets are tapped, back to the first.", width: 1206, height: 1170 }}
      clipCode={`@State private var brand = Color(red: 0.7, green: 0.68, blue: 0.78)

Ily2aColorPicker("Brand color", selection: $brand, presets: [
    ColorPreset("Rose", Color(red: 1, green: 0.13, blue: 0.27)),
    ColorPreset("Moss", Color(red: 0.3, green: 0.5, blue: 0.3)),
])`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var brand = Color.purple

    var body: some View {
        ColorField("Brand color", selection: $brand)
    }
}`}
      examples={[
        {
          title: "A see-through colour",
          lead: "Adds a rail for the opacity, and two digits to the code.",
          file: "Shade.swift",
          code: `@State private var shade = Color.black.opacity(0.4)

Ily2aColorPicker("Shade", selection: $shade, opacity: true)`,
        },
      ]}
      propsLead="Two views from one item: Ily2aColorPicker stands on the page, and ColorField is the Input's box, with the picker behind its swatch. Both take these."
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "The field's floating label. On Ily2aColorPicker, only VoiceOver reads it. It comes first, without a name." },
        { name: "selection", type: "Binding<Color>", default: "–", description: "The colour." },
        { name: "opacity", type: "Bool", default: "false", description: "Adds a rail for how see-through it is." },
        { name: "presets", type: "[ColorPreset]", default: "[]", description: "Colours to pick in one tap: ColorPreset(_ name, color)." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the field. ColorField only." },
        { name: "error", type: "String?", default: "nil", description: "What's wrong. The field shows as invalid while it's set. ColorField only." },
      ]}
      differences={
        <>
          <li>The page doesn&apos;t scroll from the area, where up and down is a colour. It does from the hue.</li>
          <li>The picker is called Ily2aColorPicker: a type named ColorPicker would replace Apple&apos;s in your app.</li>
          <li>The field reads hex codes only.</li>
          <li>There&apos;s no eyedropper.</li>
          <li>The colour is a <Code>Color</Code>, not a string.</li>
        </>
      }
      a11y={
        <>
          <li>The area is two values for VoiceOver, Strength and Brightness, and each rail is one. Swiping up or down moves them.</li>
          <li>The swatch is a button named Choose a color, and each preset is read by its name.</li>
          <li>What isn&apos;t a colour is put back when you leave the field.</li>
          <li>With Reduce Motion on, the thumbs swell at once.</li>
        </>
      }
    />
  )
}
