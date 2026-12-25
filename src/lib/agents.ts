import { COMPONENT_GROUPS, DOCS_PARTS, GITHUB_URL } from "@/constants/docs"
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/constants/site"
import { swiftInstall, swiftList } from "@/lib/swift"
import registry from "../../registry.json"

type Item = (typeof registry.items)[number]

/** The home hero's line. An agent given it reads the steps in /llms.txt. */
export const AGENT_PROMPT = `Set up ${SITE_NAME} from ${SITE_URL.replace("https://", "")}/llms.txt`

/** Only shadcn's MCP server needs it: `add` finds @ily2a in shadcn's directory, and lists it in the app by itself. */
export const REGISTRY_ADD = "npx shadcn@latest registry add @ily2a"

const POPUP_STEP =
  'In the global CSS file, move `@import "@ui-sdk/core/layer.css";` above `@import "tailwindcss";`. The CLI adds it below, where the popup loses its padding and borders.'

/** The docs page an item is on. Nothing for parts people don't add by name, like the backgrounds' engine. */
export function docsHref(item: Pick<Item, "title">): string | undefined {
  return [...DOCS_PARTS, ...COMPONENT_GROUPS.flatMap((group) => group.items)].find(({ title }) => title === item.title)?.href
}

/** Popups bring a CSS import that has to sit above Tailwind's. */
const isPopup = (item: Item) => Object.keys(item.css ?? {}).some((rule) => rule.includes("layer.css"))

/** The item's `docs` in registry.json: shadcn keeps it with what it installs, for `shadcn view` and coding agents. */
export function itemDocs(item: Item): string | undefined {
  const href = docsHref(item)
  if (!href) return undefined
  const file = item.files[0]!.target.replace(/^components\//, "@/components/").replace(/\.tsx?$/, "")
  return [`Import it from \`${file}\`. Props and examples: ${SITE_URL}${href}`, ...(isPopup(item) ? [POPUP_STEP] : [])].join("\n\n")
}

/** A docs page's Markdown version, which reads better than its HTML for an agent. */
function markdownUrl(href: string) {
  const [path, section] = href.split("#")
  return `${SITE_URL}${path}.md${section ? `#${section}` : ""}`
}

function line(item: Item) {
  return `- [${item.title}](${markdownUrl(docsHref(item)!)}): \`@ily2a/${item.name}\`${isPopup(item) ? " (popup)" : ""}. ${item.description}`
}

function componentList() {
  return COMPONENT_GROUPS.map((group) => {
    const pages = new Set(group.items.map(({ href }) => href))
    const items = registry.items.filter((item) => pages.has(docsHref(item)?.split("#")[0] ?? ""))
    return `### ${group.title}\n\n${items.map(line).join("\n")}`
  }).join("\n\n")
}

/** What a component's Agents tab shows. */
export function componentPrompt(name: string, usage: string) {
  const item = registry.items.find((entry) => entry.name === name)
  if (!item) throw new Error(`No "${name}" in registry.json`)
  return [
    `Add the ${SITE_NAME} ${item.title} to this app.`,
    `If the app has no components.json yet, set it up first: ${SITE_URL}/llms.txt`,
    `Install it:\n\n\`\`\`bash\nnpx shadcn@latest add @ily2a/${name} --yes\n\`\`\``,
    ...(isPopup(item) ? [POPUP_STEP] : []),
    `Example:\n\n\`\`\`tsx\n${usage}\n\`\`\``,
    `Props and more examples: ${markdownUrl(docsHref(item)!)}`,
  ].join("\n\n")
}

/** What a coding agent needs to set the library up, written from registry.json so it always matches what installs. */
export function llmsText() {
  return `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

The shadcn CLI copies each component into the app as source, under \`components/ily2a\`. There is no npm package. The components read the app's own shadcn theme, so they need no colours from you.

This page is about React first. For an iPhone or iPad app in SwiftUI, go to [SwiftUI](#swiftui): the steps below aren't for it.

## Set it up

Run these from the app's root.

1. Check the app has React 19 and Tailwind CSS 4. If it doesn't, stop and tell the user: don't upgrade them on your own.
2. If there's no \`components.json\`, run \`npx shadcn@latest init --defaults --yes\`.
3. Check the global CSS defines shadcn's variables (\`--primary\`, \`--foreground\`, \`--card\`, \`--border\`, \`--ring\`, \`--radius\`…). The components take their look from them. If some are missing, tell the user and offer to add shadcn's defaults.
4. Add only the components the user asked for. If they didn't name any, show them the list below and ask which. There's no registry to add first: \`@ily2a\` is in shadcn's directory.

   \`\`\`bash
   npx shadcn@latest add @ily2a/button --yes
   \`\`\`

5. For a component marked (popup): ${POPUP_STEP}

   \`\`\`css
   @import "@ui-sdk/core/layer.css";
   @import "tailwindcss";
   \`\`\`

6. Run the app's type check or build.

## Use it

- Import from the copied file: \`import { Button } from "@/components/ily2a/button"\`.
- Before you use a component, read its docs page below, or the copied file. Don't guess its props.
- The files belong to the user. Never add \`--overwrite\` over a component they may have changed without asking.
- To change the colours, change the app's shadcn variables, like \`--primary\`, not the component.

## Docs

Every docs page comes as Markdown too: add \`.md\` to its address, as the links here do.

- [Installation](${markdownUrl("/docs/installation")})
- [Theming](${markdownUrl("/docs/theming")}): the extra variables some components add, and their defaults.
- [Changelog](${markdownUrl("/docs/changelog")}): what changed, and what to edit in an older copy after a breaking change.
- [All the docs in one file](${SITE_URL}/llms-full.txt): every page as Markdown, in the menu's order.
- [Source](${GITHUB_URL}): MIT.

## Components

${componentList()}

## SwiftUI

Many components also come as SwiftUI source, for iOS 27 and up, and a few are made only for iOS. It needs no \`components.json\`, no shadcn setup, and no Swift package.

1. Check the app's minimum iOS version. If it's lower than 27, stop and tell the user: don't raise it on your own.
2. In the folder that holds the app's Swift files, add only what the user asked for, by its whole address:

   \`\`\`bash
   ${swiftInstall("swift-button")} --yes
   \`\`\`

3. The files land in \`Ily2a/\`, in that folder. If the Xcode project doesn't pick up new files from its folders by itself, add them to the app's target.
4. To change the colours or the corners, set \`.ily2aTheme(Ily2aTheme(primary: …, primaryForeground: …))\` on the app's first view, not in the component.
5. Read a component's page below before you use it. Its options aren't always the web's.

${swiftList()}
`
}
