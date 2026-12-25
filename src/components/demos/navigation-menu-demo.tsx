"use client"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/registry/navigation-menu/navigation-menu"

const COMPONENTS = [
  { title: "Button", href: "/docs/components/button", description: "Ten looks, three heights, and a press that gives." },
  { title: "Dialog", href: "/docs/components/dialog", description: "On a phone, a sheet you drag down." },
  { title: "Tabs", href: "/docs/components/tabs", description: "A thumb that slides to your pick." },
  { title: "Toast", href: "/docs/components/toast", description: "Saved, sent, failed, with the same tick." },
]

const GUIDES = [
  { title: "Installation", href: "/docs/installation", description: "Set up shadcn once, then add any component." },
  { title: "Theming", href: "/docs/theming", description: "Your colours, through shadcn's variables." },
  { title: "Agents", href: "/docs/agents", description: "One line your coding agent can follow." },
]

export function NavigationMenuDemo() {
  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenuList>
        <NavigationMenuItem value="components">
          <NavigationMenuTrigger>Components</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul role="list" className="grid w-[min(34rem,calc(100vw-3rem))] grid-cols-2 gap-1">
              {COMPONENTS.map((link) => (
                <li key={link.href}>
                  <NavigationMenuLink href={link.href} description={link.description}>
                    {link.title}
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="guides">
          <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul role="list" className="grid w-72 gap-1">
              {GUIDES.map((link) => (
                <li key={link.href}>
                  <NavigationMenuLink href={link.href} description={link.description}>
                    {link.title}
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/docs/changelog">Changelog</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
