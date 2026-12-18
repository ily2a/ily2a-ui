import type { Metadata } from "next"
import { EmptyDemo } from "@/components/demos/empty-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "What a list shows when there's nothing in it yet: a short line, and one way to start."

export const metadata: Metadata = { title: "Empty", description: DESCRIPTION }

export default function EmptyPage() {
  return (
    <ItemPage
      name="empty"
      title="Empty"
      description={DESCRIPTION}
      tags={["shadcn registry"]}
      lead="For a list, a search, or a folder with nothing in it. Say what's missing, and give one way to start. For something that went wrong, use the Alert. When the list has rows, use the Table."
      preview={<EmptyDemo />}
      previewCode={`<Empty title="No projects yet" icon={<FolderIcon />} action={<Button>New project</Button>}>
  Start one, and it shows up here.
</Empty>`}
      install="It lands in components/ily2a/empty.tsx. No package to install. The icon and the button are yours."
      usage={`import { Button } from "@/components/ily2a/button"
import { Empty } from "@/components/ily2a/empty"

export function Projects({ projects }: { projects: Project[] }) {
  if (projects.length === 0) {
    return (
      <Empty title="No projects yet" action={<Button onClick={() => create()}>New project</Button>}>
        Start one, and it shows up here.
      </Empty>
    )
  }
  return <ProjectList projects={projects} />
}`}
      usageLabel="components/projects.tsx"
      propsLead="The words under the title are the children."
      props={[
        { name: "title", type: "ReactNode", default: "–", description: "What's missing, in a few words." },
        { name: "icon", type: "ReactNode", default: "–", description: "A mark above the title. It's hidden from assistive tech." },
        { name: "action", type: "ReactNode", default: "–", description: "A button or a link: the way to start." },
        { name: "children", type: "ReactNode", default: "–", description: "The line under the title." },
      ]}
      a11y={
        <>
          <li>It is a status, so a screen reader hears it when a list becomes empty. It does not interrupt the way an alert does.</li>
          <li>The icon is hidden. The title and the line are the name.</li>
          <li>The action is the button or link you pass. Give that a name of its own.</li>
        </>
      }
    />
  )
}
