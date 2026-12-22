import type { Metadata } from "next"
import { ItemDemo } from "@/components/demos/item-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "A row with a picture or an icon, a title, a line of text, and actions. A link in its title makes the whole row a link."

export const metadata: Metadata = { title: "Item", description: DESCRIPTION }

export default function ItemDocsPage() {
  return (
    <ItemPage
      name="item"
      title="Item"
      description={DESCRIPTION}
      tags={["shadcn registry"]}
      lead="For a list of things you open or act on: files, people, settings, integrations. For values in columns, use the Table."
      preview={<ItemDemo />}
      previewCode={`<ItemGroup>
  <Item>
    <ItemMedia variant="icon"><CalendarIcon /></ItemMedia>
    <ItemContent>
      <ItemTitle href="/docs/components/calendar">Calendar</ItemTitle>
      <ItemDescription>A fill that slides to your day.</ItemDescription>
    </ItemContent>
    <ItemActions>
      <CopyButton iconOnly text="npx shadcn add @ily2a/calendar" label="Copy the command that adds the Calendar" />
    </ItemActions>
  </Item>
  …
</ItemGroup>`}
      install="It lands in components/ily2a/item.tsx. No packages: it's a server component, with no JavaScript of its own."
      usage={`import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ily2a/button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ily2a/item"

export function People() {
  return (
    <ItemGroup>
      <Item variant="outline">
        <ItemMedia variant="image">
          <Image src="/people/ines.jpg" alt="" width={40} height={40} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle render={<Link href="/people/ines" />}>Inès Moreau</ItemTitle>
          <ItemDescription>Product designer. Leads the checkout redesign.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm" variant="glass">Message</Button>
        </ItemActions>
      </Item>
    </ItemGroup>
  )
}`}
      usageLabel="components/people.tsx"
      propsLead="Every part takes the props of the element it renders: Item and ItemContent a div, ItemGroup a ul, ItemDescription a p."
      props={[
        { name: "variant", type: '"default" | "outline" | "glass"', default: '"default"', description: "On Item: no frame, a hairline, or frosted glass." },
        { name: "variant", type: '"default" | "icon" | "image"', default: '"default"', description: "On ItemMedia: as it is, a glyph in a tile, or a picture cut to a square." },
        { name: "href", type: "string", default: "–", description: "On ItemTitle: makes the whole row a link. Its actions still work on their own." },
        { name: "render", type: "ReactElement", default: "–", description: "On ItemTitle: your router's link, like render={<Link href=\"/inbox\" />}, in place of href." },
      ]}
      a11y={
        <>
          <li>ItemGroup is a list, and each Item one of its items.</li>
          <li>A row with a link is one tab stop, named by its title, with its actions after it. The focus ring goes round the whole row.</li>
          <li>Actions sit above the row&apos;s link, so a press on one does what it says and never follows the link.</li>
          <li>Pictures in ItemMedia are decoration: give them an empty alt when the title says who or what it is.</li>
        </>
      }
    />
  )
}
