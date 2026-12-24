import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A frame that holds still, and the photo you move, pinch, turn, and flip under it."

export const metadata: Metadata = { title: "Image cropper for SwiftUI", description: DESCRIPTION }

export default function ImageCropperSwiftPage() {
  return (
    <SwiftPage
      item="swift-image-cropper"
      web="/docs/components/image-cropper"
      title="Image cropper"
      description={DESCRIPTION}
      clip={{ name: "image-cropper", label: "A photo under a round frame is zoomed with the slider, moved, turned, and flipped. Thirds draw in while it moves.", width: 1206, height: 1144 }}
      clipCode={`@State private var crop = ImageCrop()

ImageCropper("Profile photo", image: photo, crop: $crop)`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var crop = ImageCrop()

    var body: some View {
        ImageCropper("Profile photo", image: UIImage(named: "Hills")!, crop: $crop)
    }
}`}
      examples={[
        {
          title: "Cut it",
          lead: "The photo isn't changed until you say so. ImageCropper.crop cuts it as it shows in the frame. Pass it the same shape.",
          file: "Cover.swift",
          code: `@State private var crop = ImageCrop()
@State private var cover: UIImage?

ImageCropper("Cover photo", image: photo, crop: $crop, frame: .rectangle(aspectRatio: 16 / 9))
Button("Save") {
    cover = ImageCropper.crop(photo, crop, aspectRatio: 16 / 9)
}`,
        },
      ]}
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "What VoiceOver calls it. It comes first, without a name." },
        { name: "image", type: "UIImage", default: "–", description: "The photo." },
        { name: "crop", type: "Binding<ImageCrop>", default: "–", description: "Which part to keep: its zoom, offset, quarter turns, and whether it's flipped." },
        { name: "frame", type: ".circle | .rectangle(aspectRatio:)", default: ".circle", description: "The shape that holds still. The ratio is width over height." },
        { name: "maxZoom", type: "CGFloat", default: "4", description: "How far it zooms in." },
        { name: "ImageCropper.crop", type: "(UIImage, ImageCrop, aspectRatio:) -> UIImage", default: "–", description: "Cuts the photo. A circle comes out as the square around it." },
      ]}
      differences={
        <>
          <li>The frame always holds still and the photo moves under it. There&apos;s no box with handles to drag.</li>
          <li>A shape always has a ratio, so there&apos;s no free crop.</li>
          <li>A round crop comes out square. Clip it to a circle where you show it.</li>
        </>
      }
      a11y={
        <>
          <li>The photo is named Crop, and VoiceOver moves it with actions. The zoom is a slider.</li>
          <li>Turn and Flip are named buttons.</li>
          <li>With Reduce Motion on, the photo turns and flips at once.</li>
        </>
      }
    />
  )
}
