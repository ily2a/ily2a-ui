import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Speak, and it's written down: the bars follow your voice, and the words come in over them."

export const metadata: Metadata = { title: "Voice input for SwiftUI", description: DESCRIPTION }

export default function VoiceInputSwiftPage() {
  return (
    <SwiftPage
      item="swift-voice-input"
      web="/docs/components/voice-input"
      title="Voice input"
      description={DESCRIPTION}
      clip={{ name: "voice-input", label: "A tap on the microphone starts it. The bars run by and the words come in over them, a scripted voice here. The tick ends it, and what was said shows under it.", width: 1206, height: 486 }}
      clipCode={`@State private var note = ""

VoiceInput(text: $note)
Text(note)`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var note = ""

    var body: some View {
        VoiceInput(text: $note)
    }
}`}
      examples={[
        {
          title: "Another language",
          lead: "Without one, it listens in the reader's own.",
          file: "French.swift",
          code: `@State private var note = ""

VoiceInput(text: $note, prompt: "Parlez", source: .speech(in: Locale(identifier: "fr_FR")))`,
        },
        {
          title: "Your own service",
          lead: "A VoiceSource is a stream of levels, from 0 to 1, and of everything said so far. When the reader stops, the stream ends.",
          file: "Service.swift",
          code: `@State private var note = ""
let service = VoiceSource {
    AsyncThrowingStream { out in
        out.yield(.level(0.6))
        out.yield(.words("What it heard"))
        out.finish()
    }
}

VoiceInput(text: $note, source: service)`,
        },
      ]}
      propsLead="Your app has to say why it listens, or iOS closes it. In your target's Info tab, add Privacy - Microphone Usage Description and Privacy - Speech Recognition Usage Description, each with a sentence. Try it on a phone: a simulator is no judge of the recognition, and on a virtual Mac, where no microphone answers, it closes the app."
      props={[
        { name: "text", type: "Binding<String>", default: "–", description: "What was said is added at its end, when it's done." },
        { name: "prompt", type: "LocalizedStringKey", default: "\"Press to speak\"", description: "Shown while it's waiting." },
        { name: "source", type: "VoiceSource", default: ".speech()", description: "What listens. Apple's own speech recognition, which stays on the phone where the language allows it." },
      ]}
      differences={
        <>
          <li>It uses Apple&apos;s speech recognition, and the bars always follow how loud you are.</li>
          <li>When the microphone is off, there&apos;s a button to Settings. A web page can&apos;t open the browser&apos;s.</li>
          <li>The language goes with the source, in <Code>.speech(in:)</Code>.</li>
        </>
      }
      a11y={
        <>
          <li>The button is named Speak. While it listens, there&apos;s Cancel and Done.</li>
          <li>What was written down is read out at the end.</li>
          <li>When a call comes in, it stops and keeps what you said. When headphones come or go, it carries on.</li>
          <li>When the microphone is off for your app, it says so, with a button to Settings.</li>
          <li>With Reduce Motion on, a still light replaces the bars.</li>
          <li>With Reduce Transparency on, the glass is a solid card.</li>
        </>
      }
    />
  )
}
