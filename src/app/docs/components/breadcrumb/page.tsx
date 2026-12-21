import type { Metadata } from "next"
import { ItemPage } from "@/components/docs/component-page"
import { Breadcrumb, BreadcrumbItem } from "@/registry/breadcrumb/breadcrumb"

const DESCRIPTION = "The way back up a page. Each earlier step is a link, and the last one is where you are."

export const metadata: Metadata = { title: "Breadcrumb", description: DESCRIPTION }

const trail = (
  <Breadcrumb>
    <BreadcrumbItem href="#breadcrumb">Home</BreadcrumbItem>
    <BreadcrumbItem href="#breadcrumb">Settings</BreadcrumbItem>
    <BreadcrumbItem>Billing</BreadcrumbItem>
  </Breadcrumb>
)

export default function BreadcrumbPage() {
  return (
    <ItemPage
      name="breadcrumb"
      title="Breadcrumb"
      description={DESCRIPTION}
      tags={["shadcn registry"]}
      lead="For a page that sits a few steps in. The steps behind you are links. The last one is the page you're on. A long trail wraps onto the next line."
      preview={trail}
      previewCode={`<Breadcrumb>
  <BreadcrumbItem href="/">Home</BreadcrumbItem>
  <BreadcrumbItem href="/settings">Settings</BreadcrumbItem>
  <BreadcrumbItem>Billing</BreadcrumbItem>
</Breadcrumb>`}
      install="It lands in components/ily2a/breadcrumb.tsx. No package to install."
      usage={`import { Breadcrumb, BreadcrumbItem } from "@/components/ily2a/breadcrumb"

export function SettingsTrail() {
  return (
    <Breadcrumb>
      <BreadcrumbItem href="/">Home</BreadcrumbItem>
      <BreadcrumbItem href="/settings">Settings</BreadcrumbItem>
      <BreadcrumbItem>Billing</BreadcrumbItem>
    </Breadcrumb>
  )
}`}
      usageLabel="components/settings-trail.tsx"
      propsLead="label goes on Breadcrumb. href and render go on BreadcrumbItem. Leave both off the last item."
      props={[
        { name: "label", type: "string", default: '"Breadcrumb"', description: "Names the nav for screen readers." },
        { name: "href", type: "string", default: "–", description: "Where that step goes. Leave it off the current page." },
        { name: "render", type: "ReactElement", default: "–", description: "A router link, like render={<Link href=\"/settings\" />}. The words stay the children." },
        { name: "className", type: "string", default: "–", description: "On the nav, or on one step." },
      ]}
      a11y={
        <>
          <li>A nav named Breadcrumb, so it can be jumped to. The steps are a list.</li>
          <li>Earlier steps are links. The current page is text, with aria-current=&quot;page&quot;.</li>
          <li>The chevrons are hidden from screen readers, and turn round in right-to-left text.</li>
          <li>The colour change on hover only happens with a mouse or trackpad.</li>
        </>
      }
    />
  )
}
