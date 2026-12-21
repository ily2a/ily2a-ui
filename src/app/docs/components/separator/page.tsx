import type { Metadata } from "next"
import { SeparatorDemo } from "@/components/demos/separator-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "A hairline between two groups. Set it upright and it takes the height of the row."

export const metadata: Metadata = { title: "Separator", description: DESCRIPTION }

export default function SeparatorPage() {
  return (
    <ItemPage
      name="separator"
      title="Separator"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For two groups a reader should take as separate. When the words already say that, as with or, mark the lines decorative and a screen reader skips them."
      preview={<SeparatorDemo />}
      previewCode={`<div className="flex items-stretch gap-6">
  <Stat value="24" label="Projects" />
  <Separator orientation="vertical" />
  <Stat value="1,280" label="Followers" />
  <Separator orientation="vertical" />
  <Stat value="312" label="Following" />
</div>`}
      install="It lands in components/ily2a/separator.tsx and installs UI SDK for you."
      usage={`import { Separator } from "@/components/ily2a/separator"

export function Profile() {
  return (
    <section className="flex flex-col gap-4">
      <h2>Hollis Grant</h2>
      <Separator />
      <p>Designs the billing and onboarding flows.</p>
    </section>
  )
}`}
      usageLabel="components/profile.tsx"
      propsLead="It also takes a className. In a row with a word between the lines, give each one flex-1."
      props={[
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Which way the line runs. A vertical line takes the height of its row." },
        { name: "decorative", type: "boolean", default: "false", description: "The line is only visual. A screen reader skips it. Leave it off when the line is the thing that divides the groups." },
        { name: "className", type: "string", default: "–", description: "On the line." },
      ]}
      a11y={
        <>
          <li>A screen reader announces a separator, and which way it runs.</li>
          <li>It never takes focus. Tab moves past it.</li>
          <li>With decorative, it has no role, so it is skipped. Use that only when the words already divide the groups.</li>
        </>
      }
    />
  )
}
