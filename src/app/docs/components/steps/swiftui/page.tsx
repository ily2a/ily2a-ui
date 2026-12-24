import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Numbered steps joined by a line that fills as they're done. And StepFlow, a task split into steps, with Back and Next."

export const metadata: Metadata = { title: "Steps for SwiftUI", description: DESCRIPTION }

export default function StepsSwiftPage() {
  return (
    <SwiftPage
      item="swift-steps"
      web="/docs/components/steps"
      title="Steps"
      description={DESCRIPTION}
      clip={{ name: "steps", label: "Next goes from Name to Plan to Review: the line fills and each step ticks itself. Then Back, twice.", width: 1206, height: 612 }}
      clipCode={`@State private var step = 0

StepFlow("Set up your account", current: $step, titles: ["Name", "Plan", "Review"], onFinish: {
    print("Done")
}) { step in
    Text(step == 0 ? "First, tell us who you are." : step == 1 ? "The free plan is enough to start." : "All set. One last look.")
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Steps {
            Step("Copy the file") { Text("Into your app's folder.") }
            Step("Use it") { Text("There's no step three.") }
        }
    }
}`}
      examples={[
        {
          title: "Onboarding",
          lead: "Give each step a status, and move it on as people go.",
          file: "Onboarding.swift",
          code: `Steps {
    Step("Make an account", status: .complete)
    Step("Add a photo", status: .current) { Text("A square one looks best.") }
    Step("Invite a friend", status: .upcoming)
}`,
        },
        {
          title: "Wait until it's filled in",
          lead: "With canGoOn off, Next waits.",
          file: "Checkout.swift",
          code: `@State private var step = 0
@State private var name = ""

StepFlow(
    "Checkout", current: $step, titles: ["Name", "Pay"],
    canGoOn: step > 0 || !name.isEmpty, finishLabel: "Pay now", onFinish: { print("Paid") }
) { step in
    if step == 0 {
        TextField("Your name", text: $name)
    } else {
        Text("Twelve euros.")
    }
}`,
        },
      ]}
      propsLead="The first three are a Step's, and the rest StepFlow's. Steps only holds them."
      props={[
        { name: "title", type: "String", default: "–", description: "The step's title. It comes first, without a name." },
        { name: "status", type: ".complete | .current | .upcoming | nil", default: "nil", description: "For a flow you go through. A complete step fills its line and ticks itself." },
        { name: "content", type: "() -> some View", default: "–", description: "What to do. It can be left out." },
        { name: "label", type: "LocalizedStringKey", default: "–", description: "StepFlow's: names the steps for VoiceOver. It comes first, without a name." },
        { name: "current", type: "Binding<Int>", default: "–", description: "The step you're on, from 0. Past the last one, they're all done." },
        { name: "titles", type: "[String]", default: "–", description: "One for each step." },
        { name: "canGoOn", type: "Bool", default: "true", description: "Set it to false until the current step is filled in." },
        { name: "finishLabel", type: "LocalizedStringKey", default: "\"Finish\"", description: "The last step's button." },
        { name: "onFinish", type: "() -> Void", default: "–", description: "What it does." },
        { name: "panel", type: "(Int) -> some View", default: "–", description: "What a step shows, from its number." },
      ]}
      differences={
        <>
          <li>The web&apos;s Stepper is StepFlow here: Stepper is Apple&apos;s. It&apos;s one view with its own Back and Next, where the web has a part for each.</li>
          <li>Steps run down the page, and StepFlow&apos;s across it. Neither turns the other way.</li>
          <li>In a StepFlow, people go back to a step that&apos;s done, and forward with Next only.</li>
        </>
      }
      a11y={
        <>
          <li>Each title in Steps is a heading that starts with its number, like Step 2, current: Add a photo.</li>
          <li>In a StepFlow each step says Done, Current step, or Not started, and one that&apos;s done is a button back to it.</li>
          <li>Moving reads out where you are, like Step 2 of 3: Plan.</li>
          <li>The rings, the ticks, and the line are hidden.</li>
          <li>With Reduce Motion on, the line fills and the tick shows at once.</li>
        </>
      }
    />
  )
}
