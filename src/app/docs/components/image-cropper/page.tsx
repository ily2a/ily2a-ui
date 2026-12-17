import type { Metadata } from "next"
import { AvatarCropperDemo, CropperDemo } from "@/components/demos/cropper-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "Pick the part of a photo to keep. Thirds draw in while you drag, and the photo turns where it is."

export const metadata: Metadata = { title: "Image cropper", description: DESCRIPTION }

export default function ImageCropperPage() {
  return (
    <ItemPage
      name="image-cropper"
      title="Image cropper"
      description={DESCRIPTION}
      lead="Drag the crop, or one of its corners or edges. Then turn the photo, or flip it: the crop keeps the same part."
      preview={<CropperDemo />}
      previewCode={`<ImageCropper label="Cover photo" alt="A full moon over mountains at night" src={photo} />`}
      install="It lands in components/ily2a/image-cropper.tsx with the Button and the Spinner, and installs UI SDK and Motion for you."
      usage={`"use client"

import { cropImage } from "@ui-sdk/react/image"
import type { ImageCrop } from "@ui-sdk/react/image-cropper"
import { useState } from "react"
import { Button } from "@/components/ily2a/button"
import { ImageCropper } from "@/components/ily2a/image-cropper"

export function CoverPhoto({ src, onSave }: { src: string; onSave: (file: File) => Promise<void> }) {
  const [crop, setCrop] = useState<ImageCrop>()
  return (
    <>
      <ImageCropper label="Cover photo" alt="Your photo" src={src} aspectRatio={3} onCropChange={setCrop} />
      <Button disabled={!crop} onClick={async () => crop && onSave(await cropImage(src, crop, { width: 1500 }))}>
        Save photo
      </Button>
    </>
  )
}`}
      usageLabel="components/cover-photo.tsx"
      propsLead={<>Also takes UI SDK&apos;s Image Cropper props: crop, defaultCrop, onCropCommit, minWidth, minHeight, controller, disabled…</>}
      props={[
        { name: "label", type: "string", default: "–", description: "What screen readers call it." },
        { name: "alt", type: "string", default: "–", description: "What's in the photo." },
        { name: "src", type: "string", default: "–", description: "The photo's address. For a file someone picked, use URL.createObjectURL(file)." },
        { name: "onCropChange", type: "(crop, details) => void", default: "–", description: "Runs as the crop moves, and once when the photo loads. Pass the crop to cropImage to get a file." },
        { name: "aspectRatio", type: "number", default: "–", description: "Keeps the crop's shape, like 16 / 9. Without it, the crop is free." },
        { name: "shape", type: '"rectangle" | "circle"', default: '"rectangle"', description: "A circle is for a profile photo: it's square underneath, holds still, and the photo moves under it." },
        { name: "mode", type: '"box" | "frame"', default: '"box"', description: "With frame, any shape holds still, with a zoom under it. A circle starts as one." },
        { name: "maxZoom", type: "number", default: "4 in a frame", description: "How far it zooms in." },
        { name: "errorLabel", type: "ReactNode", default: '"The image didn\'t load."', description: "Shows when the photo can't load." },
        { name: "cropLabel, zoomLabel, turnLabel, flipLabel, handleLabels", type: "string, or one per handle", default: "English", description: "The names of its parts." },
      ]}
      a11y={
        <>
          <li>The crop and each handle take the focus. Arrow keys move them, and Shift moves ten times as far.</li>
          <li>Plus and minus zoom, R turns the photo, and Shift with R turns it back. Escape undoes a drag.</li>
          <li>Screen readers hear the crop&apos;s size and place in pixels. UI SDK says those in English.</li>
          <li>Each handle is a 44px target. They overlap on a tiny crop, so set minWidth and minHeight for big photos.</li>
          <li>With reduced motion on, the photo turns and flips at once.</li>
        </>
      }
    >
      <Subsection
        title="A profile photo"
        lead={<>With <Code>shape=&quot;circle&quot;</Code>, drag the photo under the circle. Zoom with the wheel, a pinch or the slider. Pass the same shape to <Code>cropImage</Code> to get a round file.</>}
      >
        <Preview
          label="Profile photo example"
          code={
            <CodeBlock
              code={`<ImageCropper label="Profile photo" alt="Your photo" src={photo} shape="circle" onCropChange={setCrop} />
<Button onClick={async () => upload(await cropImage(photo, crop, { width: 256, shape: "circle" }))}>
  Save photo
</Button>`}
              lang="tsx"
              label="profile-photo.tsx"
            />
          }
        >
          <AvatarCropperDemo />
        </Preview>
      </Subsection>
      <Subsection title="A set shape" lead={<>With <Code>aspectRatio</Code>, only the corners have handles, and the crop keeps its shape.</>}>
        <Preview
          label="Wide crop example"
          code={<CodeBlock code={`<ImageCropper label="Banner" alt="Your photo" src={photo} aspectRatio={16 / 9} />`} lang="tsx" label="banner.tsx" />}
        >
          <CropperDemo aspectRatio={16 / 9} label="Banner" />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
