import type { Metadata } from "next"
import { ImageZoomDemo } from "@/components/demos/image-zoom-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "A picture that opens full screen when you press it, and flies back to its place when you close it."

export const metadata: Metadata = { title: "Image zoom", description: DESCRIPTION }

export default function ImageZoomPage() {
  return (
    <ItemPage
      name="image-zoom"
      title="Image zoom"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      popup
      lead="For screens and photos in a portfolio or a case study, where the detail matters. It wraps your picture, an img or next/image, and keeps its look."
      preview={<ImageZoomDemo />}
      previewCode={`<ImageZoom caption="The hero's bands, as the case study opens.">
  <img src="/demo/bands.svg" alt="Six bands of violet, dark at the top and pale below" className="aspect-[4/3] w-64 rounded-xl object-cover" />
</ImageZoom>`}
      install="It lands in components/ily2a/image-zoom.tsx and installs UI SDK for you."
      usage={`import Image from "next/image"
import { ImageZoom } from "@/components/ily2a/image-zoom"

export function CheckoutShot() {
  return (
    <ImageZoom zoomSrc="/work/checkout-full.png" caption="The new checkout, on one screen.">
      <Image src="/work/checkout.png" alt="The checkout: the basket, the address, and the card on one screen" width={640} height={400} className="rounded-xl" />
    </ImageZoom>
  )
}`}
      usageLabel="components/checkout-shot.tsx"
      props={[
        { name: "children", type: "ReactNode", default: "–", description: "The picture: an img, or next/image. Its alt names the full-screen view." },
        { name: "zoomSrc", type: "string", default: "–", description: "A bigger file for full screen. It fades in over the small one once it has loaded." },
        { name: "caption", type: "ReactNode", default: "–", description: "A line under the picture, full screen." },
        { name: "closeLabel", type: "string", default: '"Close"', description: "Names the close button." },
        { name: "className", type: "string", default: "–", description: "On the button around the picture." },
      ]}
      a11y={
        <>
          <li>The picture is a button named by its alt, so give the picture an alt that says what it shows.</li>
          <li>Full screen is a dialog named by the same alt. Focus goes to the close button, and comes back to the picture after.</li>
          <li>Escape, the close button, or a press anywhere closes it.</li>
          <li>It fits the window, and never grows a small file past its own size unless you give it a bigger one.</li>
          <li>With reduced motion on, it fades in place instead of flying.</li>
        </>
      }
    />
  )
}
