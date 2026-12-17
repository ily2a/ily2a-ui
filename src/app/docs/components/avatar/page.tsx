import type { Metadata } from "next"
import { NamedTeamDemo, TeamDemo } from "@/components/demos/avatar-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Cell, Preview } from "@/components/docs/preview"
import { Avatar } from "@/registry/avatar/avatar"

const DESCRIPTION = "A picture or initials, and groups that overlap, then step aside for the one you point at."

export const metadata: Metadata = { title: "Avatar", description: DESCRIPTION }

export default function AvatarPage() {
  return (
    <ItemPage
      name="avatar"
      title="Avatar"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="Point at somebody in the row. Each one is cut round the next, with no ring painted, so a group sits on anything: glass, a card, a picture."
      preview={<TeamDemo />}
      previewCode={`<AvatarGroup aria-label="Team" max={4}>
  {people.map((person) => (
    <Avatar key={person.id} name={person.name} src={person.picture} />
  ))}
</AvatarGroup>`}
      install="It lands in components/ily2a/avatar.tsx and installs UI SDK for you. Avatar and AvatarGroup are both in it."
      usage={`import { Avatar } from "@/components/ily2a/avatar"

export function Author() {
  return (
    <div className="flex items-center gap-3">
      <Avatar name="Ada Lovelace" src="/ada.jpg" alt="" />
      <p>Ada Lovelace</p>
    </div>
  )
}`}
      usageLabel="components/author.tsx"
      propsLead="The first four go on Avatar, the next three on AvatarGroup, and size on either. A group sets the size of its avatars."
      props={[
        { name: "name", type: "string", default: "–", description: "Whose it is. Their initials stand in until the picture loads, or if it doesn't." },
        { name: "src", type: "string", default: "–", description: "The picture. Without one, the initials stay." },
        { name: "alt", type: "string", default: "the name", description: 'What screen readers hear. Pass "" when the name is written right beside.' },
        { name: "render", type: "ReactElement", default: "a span", description: 'Another element, like <a href="…" /> or a button.' },
        { name: "max", type: "number", default: "–", description: "How many to show before the rest become a number. One left over is shown: it takes no more room than +1." },
        { name: "aria-label", type: "string", default: "–", description: "Names the group." },
        { name: "moreLabel", type: "(count) => string", default: '"and 3 more"', description: "What screen readers hear for the number." },
        { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "36, 44 or 56px." },
      ]}
      a11y={
        <>
          <li>Each one reads as the person&apos;s name, whether it shows a picture or initials.</li>
          <li>A group is a list, so screen readers say how many are in it.</li>
          <li>Tabbing to one that&apos;s a link or a button makes room for it too.</li>
          <li>With reduced motion on, the row makes room without sliding.</li>
        </>
      }
    >
      <Subsection title="With names" lead="Put each one in a Tooltip, inside a TooltipGroup: one name follows you along the row. A tooltip needs something the keyboard can reach, so render a link or a button.">
        <Preview
          label="With names example"
          code={
            <CodeBlock
              code={`<TooltipGroup>
  <AvatarGroup aria-label="Team" max={4}>
    {people.map((person) => (
      <Tooltip key={person.id} label={person.name}>
        <Avatar name={person.name} src={person.picture} render={<a href={person.url} />} />
      </Tooltip>
    ))}
  </AvatarGroup>
</TooltipGroup>`}
              lang="tsx"
              label="team.tsx"
            />
          }
        >
          <NamedTeamDemo />
        </Preview>
      </Subsection>
      <Subsection title="Sizes">
        <Preview
          label="Sizes example"
          className="items-end gap-8"
          code={
            <CodeBlock
              code={`<Avatar size="sm" name="Ada Lovelace" />
<Avatar name="Ada Lovelace" />
<Avatar size="lg" name="Ada Lovelace" />`}
              lang="tsx"
              label="sizes.tsx"
            />
          }
        >
          <Cell label="sm"><Avatar size="sm" name="Ada Lovelace" /></Cell>
          <Cell label="default"><Avatar name="Ada Lovelace" /></Cell>
          <Cell label="lg"><Avatar size="lg" name="Ada Lovelace" /></Cell>
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
