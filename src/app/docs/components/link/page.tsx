import type { Metadata } from "next"
import { GitHubLink } from "@/registry/github-link/github-link"
import { fetchGitHubActivity } from "@/registry/github-link/github-activity"
import { TextLink } from "@/registry/text-link/text-link"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemSection, REGISTRY_CONFIG, Tags } from "@/components/docs/component-page"
import { DocPage, Lead, Section, Subsection } from "@/components/docs/doc-page"
import { Cell } from "@/components/docs/preview"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"

const DESCRIPTION =
  "ily2a.net's links: text links in three kinds, and a GitHub link that previews your year of contributions on hover."

export const metadata: Metadata = { title: "Link", description: DESCRIPTION }

const DEMO_HANDLE = "ily2a"

const SECTIONS: TocItem[] = [
  { id: "installation", title: "Installation" },
  { id: "text-link", title: "Text link" },
  { id: "github-link", title: "GitHub link" },
]

export default async function LinkPage() {
  const activity = await fetchGitHubActivity(DEMO_HANDLE)
  return (
    <DocPage
      group="Components"
      title="Link"
      description={DESCRIPTION}
      sections={SECTIONS}
      intro={<Tags tags={["UI SDK", "Motion 15", "shadcn registry"]} />}
    >
      <Section id="installation" title="Installation">
        <Lead>Add the @ily2a registry to your components.json once, if you haven&apos;t yet. Each link then installs on its own.</Lead>
        <CodeBlock code={REGISTRY_CONFIG} lang="json" label="components.json" />
      </Section>

      <ItemSection
        name="text-link"
        title="Text link"
        lead="A bold way out, a link inside copy that fades on hover, and a nav link that turns primary."
        preview={
          <div className="flex flex-wrap items-start justify-center gap-8">
            <Cell label="action"><TextLink variant="action" href="#text-link">Back to home</TextLink></Cell>
            <Cell label="content"><TextLink variant="content" href="#text-link">a link in copy</TextLink></Cell>
            <Cell label="nav"><TextLink variant="nav" href="#text-link">View all projects</TextLink></Cell>
          </div>
        }
        previewCode={`<TextLink variant="action" href="/">Back to home</TextLink>
<TextLink variant="content" href="/docs">a link in copy</TextLink>
<TextLink variant="nav" href="/work">View all projects</TextLink>`}
        install="It lands in components/ily2a/text-link.tsx and installs Motion for you."
        usage={`import { TextLink } from "@/components/ily2a/text-link"

<p>
  Read the <TextLink href="/docs">docs</TextLink> first.
</p>`}
        usageLabel="app/page.tsx"
        propsLead="Also takes every <a> prop and Motion props (whileHover, transition…), which override the variant's."
        props={[
          { name: "variant", type: '"action" | "content" | "nav"', default: '"content"', description: "action is a way out, like on a 404. content sits in copy and breaks anywhere. nav stands alone, 36px tall." },
          { name: "render", type: "ReactElement", default: "<a>", description: "The element it renders as, like your router's link." },
        ]}
        a11y={
          <>
            <li>A real link: Enter follows it, and it joins the tab order.</li>
            <li>The focus ring uses your --ring colour, on keyboard focus only.</li>
            <li>Opening in a new tab? Say so in the text, or in an sr-only span inside it.</li>
          </>
        }
      >
        <Subsection title="With your router" lead="Pass your router's link to render; the look and the motion stay.">
          <CodeBlock
            code={`import Link from "next/link"

<TextLink variant="nav" render={<Link href="/work" />}>
  View all projects
</TextLink>`}
            lang="tsx"
            label="nav.tsx"
          />
        </Subsection>
      </ItemSection>

      <ItemSection
        name="github-link"
        title="GitHub link"
        lead="Hover or focus it for a card with your avatar, the year's contributions counting up and your weeks of squares."
        preview={
          <p className="text-lg text-muted-foreground">
            I also code on my{" "}
            <GitHubLink handle={DEMO_HANDLE} activity={activity}>
              dark side
            </GitHubLink>
            .
          </p>
        }
        previewCode={`<p>
  I also code on my{" "}
  <GitHubLink handle="${DEMO_HANDLE}" activity={activity}>
    dark side
  </GitHubLink>
  .
</p>`}
        install="It lands in components/ily2a/, with github-activity.ts beside it to fetch the data, and brings the Hover card with it."
        popup
        usage={`import { GitHubLink } from "@/components/ily2a/github-link"
import { fetchGitHubActivity } from "@/components/ily2a/github-activity"

export default async function Hero() {
  const activity = await fetchGitHubActivity("you")
  return (
    <p>
      I also code on my <GitHubLink handle="you" activity={activity}>dark side</GitHubLink>.
    </p>
  )
}`}
        usageLabel="hero.tsx"
        propsLead="The squares go from --contribution-0 (none) to --contribution-4 (your busiest days), mixed from --primary by default."
        props={[
          { name: "handle", type: "string", default: "–", description: "Your GitHub username, without the @." },
          { name: "activity", type: "GitHubActivity | null", default: "–", description: "From fetchGitHubActivity. null: a plain link, no card." },
          { name: "href", type: "string", default: "your profile", description: "Where the link goes." },
          { name: "avatarUrl", type: "string", default: "GitHub's avatar", description: "The picture in the card." },
          { name: "hint", type: "string", default: '", GitHub profile, opens in a new tab"', description: "What screen readers hear after the link text." },
          { name: "delay", type: "number", default: "40", description: "Milliseconds before the card opens." },
          { name: "closeDelay", type: "number", default: "120", description: "Milliseconds before it closes once the pointer leaves." },
        ]}
        a11y={
          <>
            <li>A real link to your profile; the hint tells screen readers where it goes and that it opens a new tab.</li>
            <li>Keyboard focus opens the card too, and Escape closes it.</li>
            <li>Touch has no hover, so a tap just follows the link: the card is a preview, not the only way to the data.</li>
            <li>With reduced motion on, the count and the squares show at once.</li>
          </>
        }
      >
        <Subsection
          title="The data"
          lead="Fetch it on the server and pass it in; Next.js caches it for a day, and on any failure it's null, so the link works without its card. It reads your public profile through github-contributions-api.jogruber.de, since GitHub has no public API for the graph without a token. The card shows your last 26 weeks with a contribution: pass { weeks: 52 } for more."
        />
        <Subsection
          title="With a Content Security Policy"
          lead="If your site sends one, add https://github.com https://avatars.githubusercontent.com to img-src so the avatar loads."
        />
      </ItemSection>
    </DocPage>
  )
}
