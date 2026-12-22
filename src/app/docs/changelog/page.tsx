import type { Metadata } from "next"
import Link from "next/link"
import { Bullets, Code, DocPage, Lead, Section, Subsection } from "@/components/docs/doc-page"
import { CHANGELOG, type Release } from "@/constants/changelog"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"
import { TextLink } from "@/registry/text-link/text-link"

const DESCRIPTION = "What changed in the components, newest first. A breaking change says what to edit in your copy."

export const metadata: Metadata = { title: "Changelog", description: DESCRIPTION }

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

/** 2026-12-22 as 22 December 2026, the same on the server and in every browser. */
function day(date: string) {
  const [year, month, dayOfMonth] = date.split("-").map(Number)
  return `${dayOfMonth} ${MONTHS[month! - 1]} ${year}`
}

const SECTIONS: TocItem[] = CHANGELOG.map(({ date }) => ({ id: date, title: day(date) }))

/** A line from the changelog, its `code` in backticks shown as code. */
function Words({ children }: { children: string }) {
  let at = 0
  return children.split("`").map((part, index) => {
    const start = at
    at += part.length + 1
    return index % 2 ? <Code key={start}>{part}</Code> : part
  })
}

function List({ title, lines }: { title: string; lines?: string[] }) {
  if (!lines?.length) return null
  return (
    <Subsection title={title}>
      <Bullets>
        {lines.map((line) => (
          <li key={line}>
            <Words>{line}</Words>
          </li>
        ))}
      </Bullets>
    </Subsection>
  )
}

function ReleaseNotes({ release }: { release: Release }) {
  return (
    <Section id={release.date} title={day(release.date)}>
      {release.breaking?.length ? (
        <Subsection title="Breaking">
          <Bullets>
            {release.breaking.map(({ change, edit }) => (
              <li key={change}>
                <Words>{change}</Words>
                <br />
                <Words>{edit}</Words>
              </li>
            ))}
          </Bullets>
        </Subsection>
      ) : null}
      <List title="Added" lines={release.added} />
      <List title="Changed" lines={release.changed} />
      <List title="Fixed" lines={release.fixed} />
    </Section>
  )
}

export default function ChangelogPage() {
  return (
    <DocPage
      group="Getting started"
      title="Changelog"
      description={DESCRIPTION}
      sections={SECTIONS}
      intro={
        <Lead>
          Your copies don&apos;t change on their own. To take a change, add the component again: see{" "}
          <TextLink variant="content" render={<Link href="/docs/installation#updating" />}>Updating</TextLink>.
        </Lead>
      }
    >
      {CHANGELOG.map((release) => (
        <ReleaseNotes key={release.date} release={release} />
      ))}
    </DocPage>
  )
}
