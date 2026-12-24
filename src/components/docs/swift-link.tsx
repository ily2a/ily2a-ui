import Link from "next/link"
import { swiftHref } from "@/constants/swift"
import { TextLink } from "@/registry/text-link/text-link"

/** On a component's card: straight to its SwiftUI page. */
export function SwiftLink({ web, title, className }: { web: string; title: string; className?: string }) {
  return (
    <TextLink variant="nav" className={className} render={<Link href={swiftHref(web)} />} aria-label={`${title} for SwiftUI`}>
      SwiftUI
    </TextLink>
  )
}
