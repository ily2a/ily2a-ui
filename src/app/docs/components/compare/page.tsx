import type { Metadata } from "next"
import { CompareDemo } from "@/components/demos/compare-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "Two pictures of the same thing, and a line you drag between them."

export const metadata: Metadata = { title: "Compare", description: DESCRIPTION }

export default function ComparePage() {
  return (
    <ItemPage
      name="compare"
      title="Compare"
      description={DESCRIPTION}
      lead="For a before and an after: a room, a retouched photo, two versions of a page. Press anywhere on it or drag, and the line follows."
      preview={<CompareDemo />}
      previewCode={`<Compare
  label="A night over the mountains"
  beforeLabel="Sketch"
  afterLabel="Final"
  before={<img src="/sketch.png" alt="The drawing: a moon over three ridges, in thin lines" />}
  after={<img src="/final.png" alt="The finished picture: a full moon over three ridges at night" />}
/>`}
      install="It lands in components/ily2a/compare.tsx, and installs UI SDK and Motion for you."
      usage={`import { Compare } from "@/components/ily2a/compare"

export function Kitchen() {
  return (
    <Compare
      label="The kitchen, before and after"
      before={<img src="/before.jpg" alt="Brown cupboards and an orange floor" />}
      after={<img src="/after.jpg" alt="The same room in white, with a wooden floor" />}
    />
  )
}`}
      usageLabel="components/kitchen.tsx"
      propsLead="Give it two pictures of the same shape. The second one sets the size, and the first is cut to fit it."
      props={[
        { name: "label", type: "string", default: "–", description: "What the two pictures show. Screen readers call the line by it." },
        { name: "before", type: "ReactNode", default: "–", description: "The picture on the left: an img, a next/image, or a video." },
        { name: "after", type: "ReactNode", default: "–", description: "The picture on the right." },
        { name: "defaultValue", type: "number", default: "50", description: "Where the line starts: how much of the first picture shows, from 0 to 100." },
        { name: "value", type: "number", default: "–", description: "Where the line is, when you keep it yourself." },
        { name: "onValueChange", type: "(value: number, details) => void", default: "–", description: "Runs as the line moves, in whole percents." },
        { name: "beforeLabel, afterLabel", type: "string", default: '"Before", "After"', description: "Written in the corners. Each leaves when its picture is nearly covered." },
        { name: "disabled", type: "boolean", default: "false", description: "The line can't be moved." },
        { name: "className", type: "string", default: "–", description: "For its width, its corners, or a shape of its own, like aspect-video." },
      ]}
      a11y={
        <>
          <li>The line is a real slider. The arrow keys move it by 1%, Page Up, Page Down, and Shift with an arrow by 10%, and Home and End go to the ends.</li>
          <li>Screen readers hear the label, then how much of the first picture shows: Before, 50%. Each picture still has its own alt.</li>
          <li>On a touch screen, a tap moves the line. A swipe up or down scrolls the page, and leaves the line where it was.</li>
          <li>Escape puts the line back while you drag.</li>
          <li>The first picture is on the left in every language.</li>
          <li>With reduced motion on, the line moves at once.</li>
        </>
      }
    >
      <Subsection
        title="Where it starts"
        lead={<>Set <Code>defaultValue</Code> to show more of one picture first. This one starts nearly finished, so its first name has already left.</>}
      >
        <Preview
          label="Start example"
          code={
            <CodeBlock
              code={`<Compare
  label="The cover, in two drafts"
  defaultValue={20}
  before={<img src="/draft.png" alt="The first draft of the cover" />}
  after={<img src="/cover.png" alt="The cover as it went to print" />}
/>`}
              lang="tsx"
              label="cover.tsx"
            />
          }
        >
          <CompareDemo label="The same night, starting nearly finished" defaultValue={20} />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
