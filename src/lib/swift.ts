import { GITHUB_URL } from "@/constants/docs"
import { REGISTRY_URL, SITE_NAME, SITE_URL } from "@/constants/site"
import { swiftHref } from "@/constants/swift"
import registry from "../../swift/registry.json"

type Item = (typeof registry.items)[number] & { registryDependencies?: string[] }

const ITEMS = registry.items as Item[]

function find(name: string): Item {
  const item = ITEMS.find((entry) => entry.name === name)
  if (!item) throw new Error(`No "${name}" in swift/registry.json`)
  return item
}

/** The item and every one it brings, each once, its own first. */
function withDependencies(name: string, seen = new Set<string>()): Item[] {
  if (seen.has(name)) return []
  seen.add(name)
  const item = find(name)
  return [item, ...(item.registryDependencies ?? []).flatMap((url) => withDependencies(url.split("/").pop()!.replace(".json", ""), seen))]
}

/** The files an item adds to the app, and where to read each on GitHub. */
export function swiftFiles(name: string) {
  return withDependencies(name).flatMap((item) =>
    item.files.map(({ path, target }) => ({ name: target.replace("~/", ""), href: `${GITHUB_URL}/blob/main/swift/${path}` })),
  )
}

/** No components.json in an Xcode project, so the whole address. */
export const swiftInstall = (name: string) => `npx shadcn@latest add ${REGISTRY_URL}/${name}.json`

/** Parts people don't add by name: the components bring them. */
const PARTS = ["swift-theme", "swift-glyph", "swift-flow", "swift-chat-light", "swift-anchored-panel", "swift-sideways-drag"]

export const SWIFT_COMPONENTS = ITEMS.filter(({ name }) => !PARTS.includes(name))

/** Where an item is documented: on its own page, or on the one it shares. */
const SHARED: Record<string, string> = {
  "swift-color-field": "/docs/components/color-picker",
  "swift-copy-button": "/docs/components/button",
  "swift-date-field": "/docs/components/date-picker",
  "swift-skeleton": "/docs/components/loading",
  "swift-spinner": "/docs/components/loading",
  "swift-time-field": "/docs/components/time-input",
}

export const swiftPage = (name: string) => SHARED[name] ?? `/docs/components/${name.replace("swift-", "")}`

/** The SwiftUI components, for /llms.txt. */
export const swiftList = () =>
  SWIFT_COMPONENTS.map(({ name, title, description }) => `- [${title}](${SITE_URL}${swiftHref(swiftPage(name))}.md): \`${name}\`. ${description}`).join("\n")

/** An item's name for people, like "Dropdown menu". */
export const swiftTitle = (name: string) => find(name).title

/** What a SwiftUI page's Agents tab shows. `also` is an item the example uses and the install doesn't bring. */
export function swiftPrompt(name: string, usage: string, page: string, also?: string) {
  return [
    `Add the ${SITE_NAME} ${find(name).title} to this iOS app. It's SwiftUI, for iOS 27 and up: check the app's minimum first, and tell the user if it's lower.`,
    `Run this in the folder that holds the app's Swift files. It adds ${swiftFiles(name).map((file) => file.name).join(", ")}:\n\n\`\`\`bash\n${swiftInstall(name)} --yes\n\`\`\``,
    "If the Xcode project doesn't pick up new files from its folders by itself, add them to the app's target.",
    ...(also ? [`The example uses the ${find(also).title} too. If the app doesn't have it:\n\n\`\`\`bash\n${swiftInstall(also)} --yes\n\`\`\``] : []),
    `Example:\n\n\`\`\`swift\n${usage}\n\`\`\``,
    `Every option and more examples: ${SITE_URL}${page}.md`,
  ].join("\n\n")
}
