import type { Metadata } from "next"
import { PaginationDemo } from "@/components/demos/pagination-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "Pages as buttons or links, with a thumb that slides to the one you're on."

export const metadata: Metadata = { title: "Pagination", description: DESCRIPTION }

export default function PaginationPage() {
  return (
    <ItemPage
      name="pagination"
      title="Pagination"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For a long list people come back to, like posts or orders. Where the numbers don't fit, it says Page 2 of 10."
      preview={<PaginationDemo />}
      previewCode={`<Pagination aria-label="Posts" pageCount={10} defaultPage={2} />`}
      install="It lands in components/ily2a/pagination.tsx with the Toggle, whose thumb it slides, and installs UI SDK for you."
      usage={`"use client"

import { useState } from "react"
import { Pagination } from "@/components/ily2a/pagination"

export function Orders({ total }: { total: number }) {
  const [page, setPage] = useState(1)

  return <Pagination aria-label="Orders" total={total} pageSize={20} page={page} onPageChange={setPage} />
}`}
      usageLabel="components/orders.tsx"
      props={[
        { name: "pageCount", type: "number", default: "–", description: "How many pages there are. Or pass total and pageSize, and it works them out." },
        { name: "page", type: "number", default: "–", description: "The current page, from 1, with onPageChange. defaultPage only sets where it starts." },
        { name: "getHref", type: "(page) => string", default: "–", description: "Each page's address. With it the pages are links, and work before the script loads." },
        { name: "link", type: "ComponentType", default: "an a", description: "Your router's link component, with getHref. It's given an href." },
        { name: "siblings", type: "number", default: "1", description: "How many pages show on each side of the current one." },
        { name: "boundaries", type: "number", default: "1", description: "How many always show at each end." },
        { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "36, 44 or 56px tall." },
        { name: "disabled", type: "boolean", default: "false", description: "Stops every page and arrow, like while results load." },
        { name: "aria-label", type: "string", default: '"Pagination"', description: "Names it. Say what the pages are of." },
        { name: "pageLabel", type: "(page, pageCount) => string", default: '"Page 2 of 10"', description: "What it says when there's no room for the numbers." },
        { name: "previousLabel, nextLabel", type: "string", default: '"Previous page", "Next page"', description: "The arrows' names." },
      ]}
      a11y={
        <>
          <li>It&apos;s a navigation landmark with a list in it, and the current page says so.</li>
          <li>At either end the arrow stays where it is and says it&apos;s disabled.</li>
          <li>When there&apos;s only room for Page 2 of 10, the new page is read out.</li>
          <li>With reduced motion on, the thumb jumps and the arrows stay still.</li>
        </>
      }
    >
      <Subsection title="As links" lead="When the page is in the address, give each one its URL. People can open one in a new tab, and search engines can follow them. Read the page from the address and pass it in. In Next.js that's searchParams, read inside Suspense.">
        <CodeBlock
          code={`"use client"

import Link from "next/link"
import { Pagination } from "@/components/ily2a/pagination"

export function PostPages({ page, pageCount }: { page: number; pageCount: number }) {
  return (
    <Pagination
      aria-label="Posts"
      pageCount={pageCount}
      page={page}
      getHref={(page) => \`?page=\${page}\`}
      link={Link}
    />
  )
}`}
          lang="tsx"
          label="components/post-pages.tsx"
        />
      </Subsection>
      <Subsection title="Sizes">
        <Preview
          label="Sizes example"
          className="flex-col gap-6"
          code={
            <CodeBlock
              code={`<Pagination size="sm" pageCount={10} />
<Pagination pageCount={10} />
<Pagination size="lg" pageCount={10} />`}
              lang="tsx"
              label="sizes.tsx"
            />
          }
        >
          <PaginationDemo size="sm" label="Small" />
          <PaginationDemo label="Default" />
          <PaginationDemo size="lg" label="Large" />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
