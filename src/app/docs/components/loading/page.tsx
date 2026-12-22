import type { Metadata } from "next"
import { ProgressDemo, SkeletonDemo } from "@/components/demos/loading-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemSection, REGISTRY_CONFIG, Tags } from "@/components/docs/component-page"
import { DocPage, Lead, Section, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { Skeleton } from "@/registry/skeleton/skeleton"
import { Spinner } from "@/registry/spinner/spinner"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"

const DESCRIPTION = "A ring that ends as a tick, and grey shapes with a light passing over them, for what isn't there yet."

export const metadata: Metadata = { title: "Loading", description: DESCRIPTION }

const SECTIONS: TocItem[] = [
  { id: "installation", title: "Installation" },
  { id: "spinner", title: "Spinner" },
  { id: "skeleton", title: "Skeleton" },
]

export default function LoadingPage() {
  return (
    <DocPage
      group="Components"
      title="Loading"
      description={DESCRIPTION}
      sections={SECTIONS}
      intro={<Tags tags={["Motion 15", "shadcn registry"]} />}
    >
      <Section id="installation" title="Installation">
        <Lead>Add the @ily2a registry to your components.json once, if you haven&apos;t yet. Each one then installs on its own.</Lead>
        <CodeBlock code={REGISTRY_CONFIG} lang="json" label="components.json" />
      </Section>

      <ItemSection
        name="spinner"
        title="Spinner"
        lead="It spins when you don't know how long. Give it progress and it fills; tell it it's done and it closes into a tick."
        preview={<ProgressDemo />}
        previewCode={`<Spinner progress={progress} done={progress === 1} label="Export" className="size-8" />`}
        install="It lands in components/ily2a/spinner.tsx and installs Motion for you."
        usage={`import { Spinner } from "@/components/ily2a/spinner"

<Spinner label="Loading your projects" />
<Spinner progress={0.4} label="Uploading" />
<Spinner done label="Uploaded" />`}
        usageLabel="app/projects/loading.tsx"
        props={[
          { name: "progress", type: "number", default: "–", description: "From 0 to 1. Without it, the ring spins." },
          { name: "done", type: "boolean", default: "false", description: "Closes the ring and draws the tick." },
          { name: "label", type: "string", default: "–", description: "What screen readers hear. Leave it out when the text beside it already says so." },
          { name: "className", type: "string", default: "–", description: "Its size and colour, like size-8 text-foreground. The ring takes the text colour." },
        ]}
        a11y={
          <>
            <li>With a label it&apos;s a progress bar that reports its percentage. Without one it&apos;s hidden, so nothing is said twice.</li>
            <li>With reduced motion on it still spins, so it never looks stuck, but the ring and the tick don&apos;t animate.</li>
          </>
        }
      >
        <Subsection title="Sizes and colour" lead="20px and your primary colour, until you say otherwise.">
          <Preview
            label="Sizes example"
            className="gap-8"
            code={
              <CodeBlock
                code={`<Spinner className="size-4" />
<Spinner />
<Spinner className="size-8 text-foreground" />
<Spinner className="size-12" />`}
                lang="tsx"
                label="sizes.tsx"
              />
            }
          >
            <Spinner className="size-4" />
            <Spinner />
            <Spinner className="size-8 text-foreground" />
            <Spinner className="size-12" />
          </Preview>
        </Subsection>
        <Subsection
          title="Only when it's slow"
          lead="Quick work shouldn't flash a spinner. useShowSpinner turns true once the work has taken 300ms, and stays true at least 500ms. Wrap work you start yourself in holdSpinner: it settles with the work, but once a spinner has shown, not before it has stayed, so the result takes its place rather than flashing past it. The Button, OTP input, File upload, and Contact form do both already."
        >
          <CodeBlock
            code={`import { Spinner, holdSpinner, useShowSpinner } from "@/components/ily2a/spinner"

const [projects, setProjects] = useState<Project[] | null>(null)
const spinning = useShowSpinner(projects === null)

useEffect(() => {
  holdSpinner(getProjects()).then(setProjects)
}, [])

if (!projects) return spinning ? <Spinner label="Loading your projects" /> : null
return <ProjectList projects={projects} />`}
            lang="tsx"
            label="projects.tsx"
          />
        </Subsection>
      </ItemSection>

      <ItemSection
        name="skeleton"
        title="Skeleton"
        lead="Shape it like what's coming, so the page doesn't jump when it lands."
        preview={<SkeletonDemo />}
        previewCode={`<div aria-busy={loading}>
  {loading ? (
    <>
      <Skeleton className="size-12 rounded-full" />
      <SkeletonText lines={3} />
    </>
  ) : (
    <Person />
  )}
</div>`}
        install="It lands in components/ily2a/skeleton.tsx. Nothing else to install."
        usage={`import { Skeleton, SkeletonText } from "@/components/ily2a/skeleton"

export default function Loading() {
  return (
    <div aria-busy className="flex flex-col gap-4">
      <Skeleton className="h-48 rounded-xl" />
      <SkeletonText lines={2} />
    </div>
  )
}`}
        usageLabel="app/projects/loading.tsx"
        propsLead="Skeleton takes every <div> prop; size it with className. These go on SkeletonText."
        props={[
          { name: "lines", type: "number", default: "3", description: "How many lines. The last one stops short, like a real paragraph." },
          { name: "className", type: "string", default: "–", description: "The width, or the gap between lines." },
        ]}
        a11y={
          <>
            <li>Hidden from screen readers. Put aria-busy on what holds it, so they know to wait.</li>
            <li>With reduced motion on, the light stays off.</li>
          </>
        }
      >
        <Subsection title="A card" lead="Any shape Tailwind can make.">
          <Preview
            label="Card skeleton example"
            code={
              <CodeBlock
                code={`<div aria-busy className="flex flex-col gap-4">
  <Skeleton className="h-36 rounded-xl" />
  <Skeleton className="h-5 w-2/5" />
  <Skeleton className="w-4/5" />
</div>`}
                lang="tsx"
                label="card-loading.tsx"
              />
            }
          >
            <div aria-busy className="flex w-full max-w-80 flex-col gap-4">
              <Skeleton className="h-36 rounded-xl" />
              <Skeleton className="h-5 w-2/5" />
              <Skeleton className="w-4/5" />
            </div>
          </Preview>
        </Subsection>
      </ItemSection>
    </DocPage>
  )
}
