import { BackToTop } from "@/registry/back-to-top/back-to-top"
import { BookingButton } from "@/registry/booking-button/booking-button"
import { ContactButton } from "@/registry/contact-button/contact-button"
import { CopyButton } from "@/registry/copy-button/copy-button"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemSection } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { ArrowUpIcon } from "@/components/docs/icons"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"

// The buttons built on Button. Each installs on its own and brings Button along.

export const FAMILY_SECTIONS: TocItem[] = [
  { id: "back-to-top", title: "Back to top" },
  { id: "booking-button", title: "Booking button" },
  { id: "contact-button", title: "Contact button" },
  { id: "copy-button", title: "Copy button" },
]

const BRINGS = "and brings Button with it, if you don't have it yet."
const DEMO_BOOKING_URL = "https://cal.com/ily2a/intro"
const INSTALL_COMMAND = "npx shadcn add @ily2a/copy-button"

export function ButtonFamily() {
  return (
    <>
      <ItemSection
        name="back-to-top"
        title="Back to top"
        lead="Rises in once the page scrolls down and glides the page back up. Every page of these docs has one: scroll down, bottom right."
        preview={
          <>
            <BackToTop floating={false} />
            <BackToTop floating={false} size="default" className="gap-1.5">
              <ArrowUpIcon />
              Back to top
            </BackToTop>
          </>
        }
        previewCode={`<BackToTop floating={false} />

<BackToTop floating={false} size="default" className="gap-1.5">
  <ArrowUpIcon />
  Back to top
</BackToTop>`}
        install={`It lands in components/ily2a/back-to-top.tsx ${BRINGS}`}
        usage={`import { BackToTop } from "@/components/ily2a/back-to-top"

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <BackToTop />
    </>
  )
}`}
        usageLabel="app/layout.tsx"
        propsLead="Also takes Button's props (variant, size, press…). className is merged last, so it can move it."
        props={[
          { name: "floating", type: "boolean", default: "true", description: "Fixed bottom right, showing once the page scrolls. false puts it in place and always shows it, like in a footer." },
          { name: "threshold", type: "number", default: "400", description: "How far down the page, in px, before it shows." },
          { name: "label", type: "string", default: '"Back to top"', description: "Its accessible name." },
          { name: "children", type: "ReactNode", default: "an arrow", description: "Replaces the arrow, like an arrow and a word." },
          { name: "spotlight", type: "boolean", default: "true", description: "The light that follows the cursor." },
        ]}
        a11y={
          <>
            <li>A native &lt;button&gt; named &quot;Back to top&quot;, in the tab order while it shows.</li>
            <li>With reduced motion on, it jumps to the top and fades instead of rising.</li>
            <li>A wheel or a touch during the glide hands the page back to the visitor.</li>
          </>
        }
      />

      <ItemSection
        name="booking-button"
        title="Booking button"
        lead="A link to your booking page that opens it in a dialog over your site, with a loading state and a way out if it fails."
        preview={<BookingButton url={DEMO_BOOKING_URL} />}
        previewCode={`<BookingButton url="${DEMO_BOOKING_URL}" />`}
        install={`It lands in components/ily2a/booking-button.tsx, installs UI SDK ${BRINGS}`}
        popup
        usage={`import { BookingButton } from "@/components/ily2a/booking-button"

<BookingButton url="https://cal.com/you/30min" />`}
        usageLabel="app/page.tsx"
        propsLead="Also takes Button's props. cta and lift are the defaults."
        props={[
          { name: "url", type: "string", default: "–", description: "Your booking page. The button links to it." },
          { name: "embedUrl", type: "string", default: "url + embed=true", description: "The page the dialog shows. The default is Cal.com's embed view." },
          { name: "title", type: "string", default: '"Book a call"', description: "Names the dialog and its page for screen readers." },
          { name: "children", type: "ReactNode", default: '"Book a call"', description: "The label." },
        ]}
        a11y={
          <>
            <li>A real link with aria-haspopup=&quot;dialog&quot;: without JavaScript, or with Cmd, Ctrl or a middle click, it opens the page.</li>
            <li>UI SDK&apos;s Dialog makes the page behind inert, locks its scroll and moves focus to Close.</li>
            <li>Escape, Close or a press outside close it, and focus goes back to the button.</li>
            <li>Screen readers hear when the page is loading, when it&apos;s ready, and when it failed.</li>
          </>
        }
      >
        <Subsection
          title="Cal.com, or another calendar"
          lead="With Cal.com the dialog closes when the booking is done, and grows with the page so only the dialog scrolls. For another calendar, point embedUrl at the page to show; url stays the link. If it hasn't loaded in 15 seconds, a link opens it in a new tab."
        >
          <CodeBlock
            code={`<BookingButton
  url="https://calendly.com/you/30min"
  embedUrl="https://calendly.com/you/30min"
  variant="glass"
>
  Pick a time
</BookingButton>`}
            lang="tsx"
            label="page.tsx"
          />
        </Subsection>
        <Subsection
          title="With a Content Security Policy"
          lead="If your site sends one, add the booking page's host to frame-src, like frame-src https://cal.com https://app.cal.com, or the dialog shows the browser's blocked page."
        />
      </ItemSection>

      <ItemSection
        name="contact-button"
        title="Contact button"
        lead="The navbar's Contact: a primary edge that sweeps round on hover, or a full-width bar with a ripple from the press."
        preview={
          <>
            <ContactButton />
            <div className="w-72">
              <ContactButton look="ripple" />
            </div>
          </>
        }
        previewCode={`<ContactButton />

<div className="w-72">
  <ContactButton look="ripple" />
</div>`}
        install={`It lands in components/ily2a/contact-button.tsx ${BRINGS}`}
        usage={`"use client"

import { ContactButton } from "@/components/ily2a/contact-button"

<ContactButton onClick={() => setContactOpen(true)} />`}
        usageLabel="navbar.tsx"
        propsLead="Also takes Button's props (onClick, render, aria-current…), except variant. --ripple sets the ripple's colour."
        props={[
          { name: "look", type: '"edge" | "ripple"', default: '"edge"', description: "edge for a desktop navbar, ripple for a compact one." },
          { name: "children", type: "ReactNode", default: '"Contact"', description: "The label, and the accessible name." },
          { name: "size", type: "Button size", default: '"default"', description: "The height. edge is 104px wide and ripple spans its container, unless className says otherwise." },
        ]}
        a11y={
          <>
            <li>A native &lt;button&gt; named by its visible label.</li>
            <li>Pass aria-current=&quot;page&quot; while the contact section or page is showing.</li>
            <li>The ripple starts from the centre for Enter and Space. With reduced motion on, the edge stays still and there&apos;s no ripple.</li>
          </>
        }
      />

      <ItemSection
        name="copy-button"
        title="Copy button"
        lead="ily2a.net's “Email me”: a press copies text, the label rolls to Copied, a tick draws on and a ring runs out from the edge."
        preview={
          <>
            <CopyButton text={INSTALL_COMMAND} label="Copy install" />
            <CopyButton variant="surface" press="scale" text="npx shadcn add @ily2a/button" label="Copy command" />
            <CopyButton iconOnly text={INSTALL_COMMAND} label="Copy install" />
          </>
        }
        previewCode={`<CopyButton text="${INSTALL_COMMAND}" label="Copy install" />
<CopyButton variant="surface" press="scale" text="npx shadcn add @ily2a/button" label="Copy command" />
<CopyButton iconOnly text="${INSTALL_COMMAND}" label="Copy install" />`}
        install={`It lands in components/ily2a/copy-button.tsx ${BRINGS}`}
        usage={`import { CopyButton } from "@/components/ily2a/copy-button"

<CopyButton text="you@example.com" label="Email me" aria-label="Email me: copy you@example.com" />`}
        usageLabel="app/page.tsx"
        propsLead="Also takes Button's props. glass and lift are the defaults. The confirming edge is --primary, a failure --destructive."
        props={[
          { name: "text", type: "string", default: "–", description: "What a press copies." },
          { name: "label", type: "string", default: '"Copy"', description: "The resting label, and the accessible name." },
          { name: "iconOnly", type: "boolean", default: "false", description: "Just the icon and its animation, like over a code block. label becomes the accessible name." },
          { name: "copiedLabel", type: "string", default: '"Copied"', description: "The label for 1.2s after a copy." },
          { name: "copiedMessage", type: "string", default: '"Copied to the clipboard"', description: "What screen readers hear once copied." },
          { name: "failedMessage", type: "string", default: '"Couldn\'t copy it: …"', description: "What they hear when the clipboard is blocked." },
          { name: "failedLabel", type: "string", default: "text", description: "The label when the clipboard is blocked. It shows the text, to copy by hand; set it when the text is long." },
          { name: "onCopy", type: "(copied: boolean) => void", default: "–", description: "Runs after each press." },
        ]}
        a11y={
          <>
            <li>A native &lt;button&gt;; a polite status says it copied, or what it couldn&apos;t copy.</li>
            <li>To say what it copies, give it an aria-label that starts with the label, so voice control users can still say it.</li>
            <li>With reduced motion on, every change is a crossfade: no slide, blur, drawing or ring.</li>
          </>
        }
      />
    </>
  )
}
