import type { Metadata } from "next"
import { ItemPage } from "@/components/docs/component-page"
import { Kbd } from "@/registry/kbd/kbd"

const DESCRIPTION = "The keys of a shortcut, as caps that go down when you press the real ones."

export const metadata: Metadata = { title: "Kbd", description: DESCRIPTION }

export default function KbdPage() {
  return (
    <ItemPage
      name="kbd"
      title="Kbd"
      description={DESCRIPTION}
      tags={["shadcn registry"]}
      lead="Try it: hold Shift, then press A. On a Mac it shows Mac symbols, and everywhere else the keys' names."
      preview={
        <>
          <Kbd keys="shift+a" />
          <Kbd keys="mod+k" />
          <Kbd keys="escape" />
        </>
      }
      previewClassName="gap-8"
      previewCode={`<Kbd keys="shift+a" />
<Kbd keys="mod+k" />
<Kbd keys="escape" />`}
      install="It lands in components/ily2a/kbd.tsx. No package to install."
      usage={`import { Kbd } from "@/components/ily2a/kbd"

export function SearchHint() {
  return (
    <p className="text-sm text-muted-foreground">
      Press <Kbd keys="mod+k" /> to search.
    </p>
  )
}`}
      usageLabel="components/search-hint.tsx"
      propsLead="It also takes everything a kbd element does, except children."
      props={[
        { name: "keys", type: "string", default: "required", description: 'Joined with +, like "mod+shift+k". mod is Command on Apple devices and Control elsewhere. Also alt, enter, escape, space, tab, backspace, up, down, left and right.' },
        { name: "listen", type: "boolean", default: "true", description: "Whether the caps follow the real keys. Letters typed in a field never move them." },
      ]}
      a11y={
        <>
          <li>Screen readers hear names, like Command K, not symbols.</li>
          <li>It only shows the shortcut. Bind the keys yourself, and put aria-keyshortcuts on the button that does the same thing.</li>
          <li>With reduced motion on, a held key changes colour but doesn&apos;t move.</li>
        </>
      }
    />
  )
}
