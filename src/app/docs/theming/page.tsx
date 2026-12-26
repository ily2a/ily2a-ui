import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { Bullets, Code, DocPage, Lead, Section, Subsection } from "@/components/docs/doc-page"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"
import registry from "../../../../registry.json"

const DESCRIPTION =
  "Components take their colours from your shadcn theme. Change your theme and they follow, in light and dark."

export const metadata: Metadata = { title: "Theming", description: DESCRIPTION }

const SECTIONS: TocItem[] = [
  { id: "your-theme", title: "Your theme" },
  { id: "extra-variables", title: "Extra variables" },
  { id: "dark-mode", title: "Dark mode" },
  { id: "high-contrast", title: "High Contrast" },
  { id: "radius-and-fonts", title: "Radius and fonts" },
  { id: "swiftui", title: "SwiftUI" },
]

// Read from registry.json, so the table always matches what installs.
const items = registry.items
  .map((item) => {
    const { light = {}, dark = {} } = (item.cssVars ?? {}) as { light?: Record<string, string>; dark?: Record<string, string> }
    return { name: item.name, title: item.title, vars: Object.entries(light).map(([name, value]) => [name, value, dark[name]] as const) }
  })
  .filter((item) => item.vars.length > 0)

const CODE = {
  contract: `:root {
  --primary: …;
  --primary-foreground: …;
  --card: …;
  --foreground: …;
  --muted-foreground: …;
  --border: …;
  --ring: …;
  --radius: …;
}`,
  swift: `import SwiftUI

@main
struct MyApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
                .ily2aTheme(Ily2aTheme(primary: .orange, primaryForeground: .black, radius: 12))
        }
    }
}`,
  override: `:root {
  --cta-1: var(--accent);
  --cta-2: var(--primary);
  --on-icon-button: var(--foreground);
}`,
}

export default function ThemingPage() {
  return (
    <DocPage group="Getting started" title="Theming" description={DESCRIPTION} sections={SECTIONS}>
      <Section id="your-theme" title="Your theme">
        <Lead>
          Components use shadcn&apos;s variables, the ones every shadcn app defines. Nothing is hard-coded, so a
          component looks like it belongs to your app from the first install.
        </Lead>
        <CodeBlock code={CODE.contract} lang="css" label="globals.css" />
      </Section>

      <Section id="extra-variables" title="Extra variables">
        <Lead>
          Some jobs have no shadcn name: a spotlight, a glass border, a close button&apos;s fill. Components that need
          one bring it with them. The CLI adds it to your <Code>:root</Code> with a default built from your
          theme&apos;s own variables, mostly <Code>--primary</Code>, so it matches your theme too.
        </Lead>
        {items.map((item) => (
          <Subsection key={item.name} title={item.title}>
            <div className="overflow-hidden rounded-card border border-glass-border">
              <table className="w-full border-collapse text-left">
                <thead className="bg-glass-bg max-tab:sr-only">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-caption font-medium text-muted-foreground">Variable</th>
                    <th scope="col" className="px-4 py-3 text-caption font-medium text-muted-foreground">Default</th>
                  </tr>
                </thead>
                <tbody>
                  {item.vars.map(([name, value, dark]) => (
                    <tr key={name} className="border-b border-glass-border last:border-b-0 max-tab:flex max-tab:flex-col max-tab:py-2">
                      <th scope="row" className="px-4 py-2.5 align-top font-mono text-14 font-normal text-primary max-tab:py-0.5">
                        --{name}
                      </th>
                      <td className="px-4 py-2.5 align-top font-mono text-13 leading-160 text-muted-foreground max-tab:py-0.5">
                        {value}
                        {dark && dark !== value && (
                          <>
                            {" "}
                            <span className="block">.dark: {dark}</span>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Subsection>
        ))}
        <Subsection title="Override them" lead="Set any of them in your CSS. Yours win.">
          <CodeBlock code={CODE.override} lang="css" label="globals.css" />
        </Subsection>
      </Section>

      <Section id="dark-mode" title="Dark mode">
        <Lead>
          The CLI writes each variable into both <Code>:root</Code> and <Code>.dark</Code>. The defaults read your
          theme&apos;s own variables, so they change with it. To set a dark value of your own, put it in your{" "}
          <Code>.dark</Code> block.
        </Lead>
      </Section>

      <Section id="high-contrast" title="High Contrast">
        <Lead>
          In Windows High Contrast, the system paints the page in its own colours and drops shadows. Every focus
          still shows, as the system&apos;s outline, and every state that was only a colour, like a picked tab or day,
          a pressed toggle or the current item, takes the system&apos;s highlight. Your theme&apos;s colours don&apos;t
          apply there, so there&apos;s nothing to set.
        </Lead>
      </Section>

      <Section id="radius-and-fonts" title="Radius and fonts">
        <Bullets>
          <li>Corners use <Code>rounded-lg</Code> and its steps, which follow your <Code>--radius</Code>.</li>
          <li>Text uses your <Code>font-sans</Code>. No font ships with a component.</li>
          <li>Sizes come from Tailwind&apos;s default scale, so nothing depends on custom type steps.</li>
        </Bullets>
      </Section>

      <Section id="swiftui" title="SwiftUI">
        <Lead>
          An iPhone app has no CSS, so the colours are in <Code>Theme.swift</Code>, under shadcn&apos;s names. Set the
          ones you want once, on your app&apos;s first view, and every component follows.
        </Lead>
        <CodeBlock code={CODE.swift} lang="swift" label="MyApp.swift" />
        <Bullets>
          <li>The colours it starts with are for a dark screen. For a light one, set your own. Glass follows your background, not the phone&apos;s light or dark setting.</li>
          <li>With Increase Contrast on, its edges, lines, and shadows get stronger by themselves.</li>
          <li>Text uses the phone&apos;s own font, and grows with the reader&apos;s text size.</li>
        </Bullets>
      </Section>
    </DocPage>
  )
}
