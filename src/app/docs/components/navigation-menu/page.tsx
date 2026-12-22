import type { Metadata } from "next"
import { NavigationMenuDemo } from "@/components/demos/navigation-menu-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "A site's top nav, with panels for the links that need more room. One panel slides and resizes from link to link."

export const metadata: Metadata = { title: "Navigation menu", description: DESCRIPTION }

export default function NavigationMenuPage() {
  return (
    <ItemPage
      name="navigation-menu"
      title="Navigation menu"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      popup
      lead="For a site's main links, grouped into panels. For a list of actions, use the Dropdown menu. On a phone, put the same links in a Drawer."
      preview={<NavigationMenuDemo />}
      previewClassName="min-h-80 items-start pt-12"
      previewCode={`<NavigationMenu aria-label="Main">
  <NavigationMenuList>
    <NavigationMenuItem value="components">
      <NavigationMenuTrigger>Components</NavigationMenuTrigger>
      <NavigationMenuContent>
        <ul className="grid w-[34rem] grid-cols-2 gap-1">
          <li>
            <NavigationMenuLink href="/docs/components/button" description="Ten looks, three heights and a press that gives.">
              Button
            </NavigationMenuLink>
          </li>
          …
        </ul>
      </NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem value="guides">…</NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuLink href="/docs/changelog">Changelog</NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>`}
      install="It lands in components/ily2a/navigation-menu.tsx and installs UI SDK for you."
      usage={`import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ily2a/navigation-menu"

export function SiteNav() {
  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenuList>
        <NavigationMenuItem value="work">
          <NavigationMenuTrigger>Work</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-80 gap-1">
              <li>
                <NavigationMenuLink href="/work/checkout" description="Fewer steps to pay, on every screen.">
                  Checkout
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="/work/onboarding" description="A first week that teaches by doing.">
                  Onboarding
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/about" current>About</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}`}
      usageLabel="components/site-nav.tsx"
      propsLead="The menu's props go on NavigationMenu. Every part takes the props of the UI SDK Navigation Menu part it's built on, like closeOnSelect and keepMounted."
      props={[
        { name: "aria-label", type: "string", default: "–", description: "Names the navigation, like \"Main\". Required." },
        { name: "delay", type: "number", default: "50", description: "Milliseconds the pointer rests on a trigger before its panel opens." },
        { name: "closeDelay", type: "number", default: "50", description: "Milliseconds the panel stays once the pointer leaves." },
        { name: "openOnHover", type: "boolean", default: "true", description: "false opens panels on a press only." },
        { name: "side", type: '"top" | "right" | "bottom" | "left"', default: '"bottom"', description: "Where the panel opens. It flips when there's no room." },
        { name: "align", type: '"start" | "center" | "end"', default: '"start"', description: "How the panel lines up with its trigger." },
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "A column of links, with panels opening beside it." },
        { name: "description", type: "ReactNode", default: "–", description: "On a link: a line under its title, which makes it a row for a panel." },
        { name: "icon", type: "ReactNode", default: "–", description: "On a link: an icon before its title." },
        { name: "current", type: "boolean", default: "false", description: "On a link: the page you're on." },
        { name: "className", type: "string", default: "–", description: "On NavigationMenuContent, for the panel's width, like w-80." },
      ]}
      a11y={
        <>
          <li>It&apos;s a nav landmark with the name you give it. Triggers are buttons that show groups of ordinary links.</li>
          <li>Tab moves through the triggers and links. Enter or Space opens a panel, Tab goes into it, and Escape closes it and goes back to its trigger.</li>
          <li>The arrow keys move along the row and through a panel. Down opens a panel and moves into it.</li>
          <li>The current page&apos;s link says so. In Windows High Contrast it gets a bar.</li>
          <li>With reduced motion on, the panel fades in place, and the pill and the panels don&apos;t slide.</li>
        </>
      }
    />
  )
}
