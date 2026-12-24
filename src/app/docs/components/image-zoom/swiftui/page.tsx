import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A picture that opens full screen when you tap it, and flies back to its place when you close it. Open, you can pinch it and drag it away."

export const metadata: Metadata = { title: "Image zoom for SwiftUI", description: DESCRIPTION }

export default function ImageZoomSwiftPage() {
  return (
    <SwiftPage
      item="swift-image-zoom"
      web="/docs/components/image-zoom"
      title="Image zoom"
      description={DESCRIPTION}
      clip={{ name: "image-zoom", label: "A picture of a sun over hills is tapped and flies to full screen. It's dragged down, and flies back to its place.", width: 1206, height: 2622 }}
      clipCode={`ImageZoom(photo, label: "A sun over hills")
    .frame(height: 240)`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        ImageZoom(UIImage(named: "Hills")!, label: "A sun over hills")
            .frame(height: 240)
    }
}`}
      examples={[
        {
          title: "A bigger file",
          lead: "It loads when the picture opens, and fades in over the small one.",
          file: "Photo.swift",
          code: `ImageZoom(
    photo, label: "A sun over hills",
    zoomURL: URL(string: "https://example.com/hills-large.jpg"),
    caption: "Taken in June."
)
.frame(height: 240)`,
        },
      ]}
      propsLead="Give it a frame: the picture fills it."
      props={[
        { name: "image", type: "UIImage", default: "–", description: "The picture. It comes first, without a name." },
        { name: "label", type: "String", default: "–", description: "What's in it, for VoiceOver." },
        { name: "zoomURL", type: "URL?", default: "nil", description: "A bigger file to show full screen." },
        { name: "caption", type: "LocalizedStringKey?", default: "nil", description: "A line under the picture, full screen." },
        { name: "radius", type: "CGFloat?", default: "nil", description: "The small picture's corners. The theme's, unless you give one." },
      ]}
      differences={
        <>
          <li>It takes a UIImage, where the web wraps an img.</li>
          <li>Full screen, you can pinch it or tap it twice to look closer, and drag it away to close.</li>
          <li>A tap on the picture doesn&apos;t close it, only one beside it.</li>
        </>
      }
      a11y={
        <>
          <li>The picture is a button and an image named by its label, with Opens it full screen as its hint.</li>
          <li>VoiceOver stays in the full-screen view, can zoom it, and closes it with the button or the two-finger scrub.</li>
          <li>With Reduce Motion on, it fades in place instead of flying.</li>
        </>
      }
    />
  )
}
