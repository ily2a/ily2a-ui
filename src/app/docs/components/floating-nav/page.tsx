import type { Metadata } from "next"
import { NavDemo } from "@/components/demos/nav-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"

const DESCRIPTION = "ily2a.net's navbar: a glass bar at the bottom of the page that glides to the section you pick."

export const metadata: Metadata = { title: "Floating nav", description: DESCRIPTION }

export default function FloatingNavPage() {
  return (
    <ItemPage
      name="floating-nav"
      title="Floating nav"
      description={DESCRIPTION}
      tags={["Motion 15", "shadcn registry"]}
      lead="Held in place here. On your page it floats at the bottom of the window, over everything. For an article's sections in a list beside it, use the Table of contents."
      preview={<NavDemo craft="#installation" skills="#floating-nav" />}
      previewCode={`<FloatingNav
  start={<Logo />}
  items={[
    { label: "Craft", href: "#craft", icon: <CraftIcon /> },
    { label: "Skills", href: "#skills", icon: <SkillsIcon /> },
  ]}
  end={<ContactButton />}
/>`}
      install="It lands in components/ily2a/floating-nav.tsx, brings the Button along and installs Motion for you. The Contact button is its own item."
      usage={`import { ContactButton } from "@/components/ily2a/contact-button"
import { FloatingNav } from "@/components/ily2a/floating-nav"

export default function Page() {
  return (
    <main className="pb-28">
      <section id="work">…</section>
      <section id="about">…</section>
      <FloatingNav
        items={[
          { label: "Work", href: "#work" },
          { label: "About", href: "#about" },
        ]}
        end={<ContactButton />}
      />
    </main>
  )
}`}
      usageLabel="app/page.tsx"
      props={[
        { name: "items", type: "FloatingNavItem[]", default: "–", description: 'Each has a label and an href, and can have an icon. "#id" glides to that section; anything else is a plain link.' },
        { name: "start", type: "ReactNode", default: "–", description: "Before the items, like your logo." },
        { name: "end", type: "ReactNode", default: "–", description: "After the items, like a Contact button. On a narrow screen it takes the room that's left." },
        { name: "current", type: "string", default: "–", description: "The current item's href, for links between pages. Left out, the # items follow the page." },
        { name: "delay", type: "number", default: "0", description: "Seconds before it slides up, like after a hero's intro." },
        { name: "floating", type: "boolean", default: "true", description: "false renders it in place, with no entrance." },
        { name: "aria-label", type: "string", default: '"Main"', description: "Names the navigation." },
      ]}
      a11y={
        <>
          <li>A navigation with a list of real links, so they open in a new tab and work without JavaScript.</li>
          <li>The current one has aria-current, so a screen reader says where you are. It looks the same as the others. Picking a section moves focus there with the page.</li>
          <li>On a narrow screen an icon stands in for its label, which screen readers still hear. Every tap area is 44px.</li>
          <li>With reduced motion on, it&apos;s simply there, and sections jump into view.</li>
          <li>It covers the bottom of the page, so leave about 112px under your last section.</li>
        </>
      }
    >
      <Subsection title="Between pages" lead="Give an item your router's link, and say which page you're on. It slides up once per visit, then stays put.">
        <CodeBlock
          code={`"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { FloatingNav } from "@/components/ily2a/floating-nav"

export function Nav() {
  return (
    <FloatingNav
      current={usePathname()}
      items={[
        { label: "Work", href: "/work", render: <Link href="/work" /> },
        { label: "About", href: "/about", render: <Link href="/about" /> },
      ]}
    />
  )
}`}
          lang="tsx"
          label="components/nav.tsx"
        />
      </Subsection>
    </ItemPage>
  )
}
