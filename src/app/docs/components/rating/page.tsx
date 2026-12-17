import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { Rating } from "@/registry/rating/rating"

const DESCRIPTION = "Stars that draw themselves as you point, and fill when you pick."

export const metadata: Metadata = { title: "Rating", description: DESCRIPTION }

export default function RatingPage() {
  return (
    <ItemPage
      name="rating"
      title="Rating"
      description={DESCRIPTION}
      lead="Run the mouse along the stars: each one draws its outline. Press, and they fill one after the other."
      preview={<Rating label="How was it?" />}
      previewCode={`<Rating label="How was it?" />`}
      install="It lands in components/ily2a/rating.tsx and installs UI SDK for you."
      usage={`import { Rating } from "@/components/ily2a/rating"

export default function Page() {
  return (
    <form>
      <Rating label="How was it?" name="score" required />
    </form>
  )
}`}
      usageLabel="app/review/page.tsx"
      propsLead={<>Also takes UI SDK&apos;s Rating props: value, onValueChange, name, required, loop…</>}
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "Names the rating. Without one, give it an aria-label." },
        { name: "defaultValue", type: "number | null", default: "null", description: "The score at first." },
        { name: "max", type: "number", default: "5", description: "How many stars." },
        { name: "step", type: "number", default: "1", description: "0.5 makes half stars." },
        { name: "readOnly", type: "boolean", default: "false", description: "Shows a score, like an average of 4.2, that nobody can change." },
        { name: "deselectable", type: "boolean", default: "false", description: "Pressing the picked star again clears the score." },
        { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "How tall the row is: 36, 44 or 56px. When it's readOnly, it's only the stars." },
        { name: "getValueLabel", type: "(value, max) => string", default: '"3 stars"', description: "What screen readers call a score. Pass it from a client component." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the stars." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The rating shows as invalid while it's set." },
      ]}
      a11y={
        <>
          <li>It&apos;s a radio group: one Tab stop, and the arrow keys change the score.</li>
          <li>Each star is named by its score, like 3 stars.</li>
          <li>With readOnly, it&apos;s one image named by the score, and there&apos;s nothing to focus.</li>
          <li>With reduced motion on, the stars light up without drawing.</li>
        </>
      }
    >
      <Subsection title="Half stars" lead="Press the first half of a star for half a point. From the keyboard, each arrow press is half a star.">
        <Preview
          label="Half stars example"
          code={<CodeBlock code={`<Rating label="The film" step={0.5} defaultValue={3.5} />`} lang="tsx" label="film.tsx" />}
        >
          <Rating label="The film" step={0.5} defaultValue={3.5} />
        </Preview>
      </Subsection>
      <Subsection title="An average" lead="readOnly takes any score, and fills the last star just as far.">
        <Preview
          label="Average example"
          code={<CodeBlock code={`<Rating readOnly value={4.2} size="sm" description="From 18 reviews" />`} lang="tsx" label="reviews.tsx" />}
        >
          <Rating readOnly value={4.2} size="sm" description="From 18 reviews" />
        </Preview>
      </Subsection>
      <Subsection title="Sizes">
        <Preview
          label="Sizes example"
          className="flex-col gap-4"
          code={
            <CodeBlock
              code={`<Rating aria-label="Small" size="sm" defaultValue={3} />
<Rating aria-label="Default" defaultValue={3} />
<Rating aria-label="Large" size="lg" defaultValue={3} />`}
              lang="tsx"
              label="sizes.tsx"
            />
          }
        >
          <Rating aria-label="Small" size="sm" defaultValue={3} />
          <Rating aria-label="Default" defaultValue={3} />
          <Rating aria-label="Large" size="lg" defaultValue={3} />
        </Preview>
      </Subsection>
      <Subsection title="Error and disabled">
        <Preview
          label="Error and disabled example"
          className="flex-col gap-6"
          code={
            <CodeBlock
              code={`<Rating label="Your stay" error="Pick a score first." />
<Rating label="Their reply" defaultValue={4} disabled />`}
              lang="tsx"
              label="stay.tsx"
            />
          }
        >
          <Rating label="Your stay" error="Pick a score first." />
          <Rating label="Their reply" defaultValue={4} disabled />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
