import type { Metadata } from "next"
import { RevealDemo, RevealParagraphDemo } from "@/components/demos/reveal-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "A heading that comes in word by word, behind a small light."

export const metadata: Metadata = { title: "Text reveal", description: DESCRIPTION }

export default function TextRevealPage() {
  return (
    <ItemPage
      name="text-reveal"
      title="Text reveal"
      description={DESCRIPTION}
      tags={["CSS only", "shadcn registry"]}
      lead="A light crosses the line, and the words come in behind it, in your colour until they cool. Here it lands as the full stop, and stays lit. For a line that shows work going on, use the Shimmer."
      preview={<RevealDemo />}
      previewCode={`<TextReveal as="h2" lit className="text-5xl font-bold">
  Every word comes in behind the light.
</TextReveal>`}
      previewClassName="min-h-80"
      install="It lands in components/ily2a/text-reveal.tsx and installs nothing else: the animation is CSS."
      usage={`import { TextReveal } from "@/components/ily2a/text-reveal"

export function Hero() {
  return (
    <TextReveal as="h1" immediate className="text-5xl font-bold">
      We build small, sharp tools.
    </TextReveal>
  )
}`}
      usageLabel="components/hero.tsx"
      props={[
        { name: "children", type: "ReactNode", default: "–", description: "The text. Bold words, links and line breaks stay as they are." },
        { name: "as", type: '"h1" to "h6", "p", "div", "span", "blockquote"', default: '"p"', description: "The element it is." },
        { name: "immediate", type: "boolean", default: "false", description: "Starts with the page. Without it, it waits until it's scrolled to." },
        { name: "lit", type: "boolean", default: "false", description: "The light lands as the full stop at the end, and stays lit. Without a full stop, it fades." },
        { name: "delay", type: "number", default: "0", description: "Milliseconds before the light sets off." },
        { name: "duration", type: "number", default: "by length", description: "Milliseconds the light takes to cross it all. By default 26 a letter, and 1,800 at most." },
      ]}
      a11y={
        <>
          <li>Screen readers, search engines and copy-paste get the whole sentence, with its spaces. The light is hidden from them.</li>
          <li>With reduced motion on, the text is there from the start. The same goes for printing, and for a browser with no JavaScript.</li>
          <li>It plays once. Scrolling back doesn&apos;t make anyone wait for it again.</li>
          <li>Keep it for a heading or a line. Nobody wants to wait for a page of text.</li>
        </>
      }
    >
      <Subsection
        title="On a hero"
        lead={<>Set <Code>immediate</Code> on text that&apos;s on screen when the page opens. It starts with the first paint, without waiting for React. The rest of the page waits until it&apos;s scrolled to.</>}
      />
      <Subsection title="More than plain words" lead="Links, bold words and line breaks work inside it, and a long text goes faster.">
        <Preview
          label="Paragraph example"
          code={
            <CodeBlock
              code={`<TextReveal>
  It goes through <strong>bold words</strong> and <a href="/links">links</a> without breaking them.
</TextReveal>`}
              lang="tsx"
              label="paragraph.tsx"
            />
          }
        >
          <RevealParagraphDemo />
        </Preview>
      </Subsection>
      <Subsection title="Play it again" lead={<>Give it a new <Code>key</Code>, and it starts over. Do the same when the text changes.</>}>
        <CodeBlock code={`<TextReveal key={slide}>{titles[slide]}</TextReveal>`} lang="tsx" label="slides.tsx" />
      </Subsection>
    </ItemPage>
  )
}
