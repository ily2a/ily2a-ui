import { COMPONENT_GROUPS, DOCS_PARTS, GITHUB_URL } from "@/constants/docs"
import { REGISTRY_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/constants/site"
import registry from "../../registry.json"

type Item = (typeof registry.items)[number]

/** The home hero's line. An agent given it reads the steps in /llms.txt. */
export const AGENT_PROMPT = `Set up ${SITE_NAME} from ${SITE_URL.replace("https://", "")}/llms.txt`

export const REGISTRY_ADD = `npx shadcn@latest registry add "@ily2a=${REGISTRY_URL}/{name}.json"`

const POPUP_STEP =
  'In the global CSS file, move `@import "@ui-sdk/core/layer.css";` above `@import "tailwindcss";`. The CLI adds it below, where the popup loses its padding and borders.'

/** The docs page an item is on. Nothing for parts people don't add by name, like the backgrounds' engine. */
export function docsHref(item: Pick<Item, "title">): string | undefined {
  return [...DOCS_PARTS, ...COMPONENT_GROUPS.flatMap((group) => group.items)].find(({ title }) => title === item.title)?.href
}

/** Popups bring a CSS import that has to sit above Tailwind's. */
const isPopup = (item: Item) => Object.keys(item.css ?? {}).some((rule) => rule.includes("layer.css"))

function line(item: Item) {
  return `- [${item.title}](${SITE_URL}${docsHref(item)}): \`@ily2a/${item.name}\`${isPopup(item) ? " (popup)" : ""}. ${item.description}`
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
    `If components.json has no "@ily2a" registry yet, set it up first: ${SITE_URL}/llms.txt`,
    `Install it:\n\n\`\`\`bash\nnpx shadcn@latest add @ily2a/${name} --yes\n\`\`\``,
    ...(isPopup(item) ? [POPUP_STEP] : []),
    `Example:\n\n\`\`\`tsx\n${usage}\n\`\`\``,
    `Props and more examples: ${SITE_URL}${docsHref(item)}`,
  ].join("\n\n")
}

/** What a coding agent needs to set the library up, written from registry.json so it always matches what installs. */
export function llmsText() {
  return `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

The shadcn CLI copies each component into the app as source, under \`components/ily2a\`. There is no npm package. The components read the app's own shadcn theme, so they need no colours from you.

## Set it up

Run these from the app's root.

1. Check the app has React 19 and Tailwind CSS 4. If it doesn't, stop and tell the user: don't upgrade them on your own.
2. If there's no \`components.json\`, run \`npx shadcn@latest init --defaults --yes\`.
3. Check the global CSS defines shadcn's variables (\`--primary\`, \`--foreground\`, \`--card\`, \`--border\`, \`--ring\`, \`--radius\`…). The components take their look from them. If some are missing, tell the user and offer to add shadcn's defaults.
4. Add the registry, once:

   \`\`\`bash
   ${REGISTRY_ADD}
   \`\`\`

5. Add only the components the user asked for. If they didn't name any, show them the list below and ask which.

   \`\`\`bash
   npx shadcn@latest add @ily2a/button --yes
   \`\`\`

6. For a component marked (popup): ${POPUP_STEP}

   \`\`\`css
   @import "@ui-sdk/core/layer.css";
   @import "tailwindcss";
   \`\`\`

7. Run the app's type check or build.

## Use it

- Import from the copied file: \`import { Button } from "@/components/ily2a/button"\`.
- Before you use a component, read its docs page below, or the copied file. Don't guess its props.
- The files belong to the user. Never add \`--overwrite\` over a component they may have changed without asking.
- To change the colours, change the app's shadcn variables, like \`--primary\`, not the component.

## Docs

- [Installation](${SITE_URL}/docs/installation)
- [Theming](${SITE_URL}/docs/theming): the extra variables some components add, and their defaults.
- [Source](${GITHUB_URL}): MIT.

## Components

${componentList()}
`
}
