import type { Metadata } from "next"
import { GlassCard } from "@/registry/glass-card/glass-card"
import { ProjectCard } from "@/registry/project-card/project-card"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"
import { StripedArt } from "@/components/demos/striped-art"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemSection, REGISTRY_CONFIG, Tags } from "@/components/docs/component-page"
import { DocPage, Lead, Section, Subsection } from "@/components/docs/doc-page"

const DESCRIPTION =
  "ily2a.net's cards: a frosted one with a glow that follows the mouse, and a project card whose picture melts into its text on hover."

export const metadata: Metadata = { title: "Card", description: DESCRIPTION }

const SECTIONS: TocItem[] = [
  { id: "installation", title: "Installation" },
  { id: "glass-card", title: "Glass card" },
  { id: "project-card", title: "Project card" },
]

export default function CardPage() {
  return (
    <DocPage
      group="Components"
      title="Card"
      description={DESCRIPTION}
      sections={SECTIONS}
      intro={<Tags tags={["Motion 15", "shadcn registry"]} />}
    >
      <Section id="installation" title="Installation">
        <Lead>Add the @ily2a registry to your components.json once, if you haven&apos;t yet. Each card then installs on its own.</Lead>
        <CodeBlock code={REGISTRY_CONFIG} lang="json" label="components.json" />
      </Section>

      <ItemSection
        name="glass-card"
        title="Glass card"
        lead="Frosted, with a lit top edge. With spotlight on, a glow in your primary colour follows the mouse, or lights where a finger lands."
        preview={
          <GlassCard spotlight className="w-full max-w-90">
            <p className="heading-sub">Move over me</p>
            <p className="text-body-card text-muted-foreground">The glow follows the pointer and fades when it leaves.</p>
          </GlassCard>
        }
        previewCode={`<GlassCard spotlight>
  <h3>Move over me</h3>
  <p>The glow follows the pointer and fades when it leaves.</p>
</GlassCard>`}
        install="It lands in components/ily2a/glass-card.tsx and installs Motion for you."
        usage={`import { GlassCard } from "@/components/ily2a/glass-card"

<GlassCard spotlight className="max-w-sm">
  <h3>Design</h3>
  <p>From the first sketch to the last pixel.</p>
</GlassCard>`}
        usageLabel="app/page.tsx"
        propsLead="Also takes every <div> prop. It's a flex column with a gap and padding; change them with className."
        props={[
          { name: "spotlight", type: "boolean", default: "false", description: "The glow that follows the mouse or finger." },
          { name: "overlay", type: "boolean", default: "false", description: "A denser fill, for a card that floats over other content." },
        ]}
        a11y={
          <>
            <li>A plain div: give it the heading or the list item it needs.</li>
            <li>The glow is decoration. It&apos;s hidden from screen readers and never catches a click.</li>
            <li>Text sits on whatever is behind the glass, so check its contrast over the busiest part.</li>
          </>
        }
      >
        <Subsection
          title="The glow's colour"
          lead="It reads --brand-glow, 13% of your --primary by default. Change the variable in your global CSS to make it stronger or another colour."
        />
      </ItemSection>

      <ItemSection
        name="project-card"
        title="Project card"
        lead="On hover the picture blurs in steps, deepest at the bottom, and the title, text and tags rise over it."
        preview={
          <ProjectCard
            href="#project-card"
            title="Night shift"
            description="A dashboard for people who work while the city sleeps."
            tags={["Product design", "React"]}
            image={<StripedArt />}
            className="w-full max-w-110"
          />
        }
        previewCode={`<ProjectCard
  href="/work/night-shift"
  title="Night shift"
  description="A dashboard for people who work while the city sleeps."
  tags={["Product design", "React"]}
  image={<img src="/night-shift.jpg" alt="" />}
/>`}
        install="It lands in components/ily2a/project-card.tsx and installs Motion for you."
        usage={`import Image from "next/image"
import Link from "next/link"
import { ProjectCard } from "@/components/ily2a/project-card"

<ProjectCard
  render={<Link href="/work/night-shift" />}
  title="Night shift"
  description="A dashboard for people who work while the city sleeps."
  tags={["Product design", "React"]}
  image={<Image src="/night-shift.jpg" alt="" fill sizes="50vw" />}
/>`}
        usageLabel="app/work/page.tsx"
        propsLead="Also takes every <a> prop, like target."
        props={[
          { name: "title", type: "string", default: "–", description: "The project's name." },
          { name: "description", type: "string", default: "–", description: "A line under the title." },
          { name: "tags", type: "string[]", default: "[]", description: "Filled with your primary colour." },
          { name: "image", type: "ReactNode", default: "–", description: "An <img>, next/image with fill, or anything else. It covers a 16:10 frame." },
          { name: "hoverImage", type: "ReactNode", default: "–", description: "A second picture that fades in on hover." },
          { name: "headingLevel", type: "2 | 3 | 4", default: "3", description: "The title's heading level." },
          { name: "render", type: "ReactElement", default: "<a>", description: "The element it renders as, like your router's link." },
        ]}
        a11y={
          <>
            <li>One link, with the title, text and tags inside, so screen readers get them without hovering.</li>
            <li>Keyboard focus shows the same as hover.</li>
            <li>Touch has no hover: the tags sit on the picture and the text below it. Cards under 320px wide do the same.</li>
            <li>The title already names the link, so give the picture an empty alt unless it says something more.</li>
            <li>With reduced motion on, the text fades in without rising.</li>
          </>
        }
      />
    </DocPage>
  )
}
