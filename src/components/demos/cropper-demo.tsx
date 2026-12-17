"use client"

import { cropImage } from "@ui-sdk/react/image"
import type { ImageCrop } from "@ui-sdk/react/image-cropper"
import { useEffect, useState } from "react"
import { Avatar } from "@/registry/avatar/avatar"
import { Button } from "@/registry/button/button"
import { ImageCropper } from "@/registry/image-cropper/image-cropper"

// A night drawn in the page's own colours, so there's a picture to crop without a photo of anyone.
function draw(color: (step: number) => string) {
  const stars = Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 397) % 1200}" cy="${(i * 211) % 460}" r="${1 + (i % 3) * 0.7}" fill="${color(7)}" opacity="${0.25 + (i % 4) * 0.2}"/>`).join("")
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color(1)}"/><stop offset=".55" stop-color="${color(3)}"/><stop offset=".8" stop-color="${color(5)}"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="${color(7)}" stop-opacity=".5"/><stop offset="1" stop-color="${color(7)}" stop-opacity="0"/></radialGradient></defs>
<rect width="1200" height="800" fill="url(#sky)"/>${stars}
<circle cx="840" cy="270" r="230" fill="url(#glow)"/><circle cx="840" cy="270" r="82" fill="${color(7)}"/><circle cx="812" cy="248" r="15" fill="${color(5)}" opacity=".35"/><circle cx="866" cy="296" r="22" fill="${color(5)}" opacity=".35"/>
<path d="M0 560 170 420l130 110 190-200 210 220 150-110 170 130 180-90v360H0z" fill="${color(3)}"/>
<path d="M0 650l220-130 190 120 230-150 220 160 340-130v280H0z" fill="${color(2)}"/>
<path d="M0 720q300-90 600-20t600-30v130H0z" fill="${color(1)}"/></svg>`
}

function usePicture() {
  const [src, setSrc] = useState<string>()
  useEffect(() => {
    const theme = getComputedStyle(document.documentElement)
    const url = URL.createObjectURL(new Blob([draw((step) => theme.getPropertyValue(`--scene-${step}`).trim())], { type: "image/svg+xml" }))
    // The colours can only be read in the page, after it's there.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSrc(url)
    return () => URL.revokeObjectURL(url)
  }, [])
  return src
}

const ALT = "A full moon over mountains at night"

export function CropperDemo({ aspectRatio, label = "Cover photo" }: { aspectRatio?: number; label?: string }) {
  return <ImageCropper label={label} alt={ALT} src={usePicture()} aspectRatio={aspectRatio} minWidth={160} minHeight={160} className="max-w-120" />
}

export function AvatarCropperDemo() {
  const src = usePicture()
  const [crop, setCrop] = useState<ImageCrop>()
  const [avatar, setAvatar] = useState<string>()
  useEffect(() => () => {
    if (avatar) URL.revokeObjectURL(avatar)
  }, [avatar])

  return (
    <div className="flex w-full max-w-100 flex-col gap-4">
      <ImageCropper label="Profile photo" alt={ALT} src={src} shape="circle" onCropChange={setCrop} />
      <div className="flex items-center justify-between gap-4">
        <Avatar name="Moon" src={avatar} />
        <Button
          disabled={!src || !crop}
          onClick={async () => {
            if (src && crop) setAvatar(URL.createObjectURL(await cropImage(src, crop, { width: 256, shape: "circle" })))
          }}
        >
          Save photo
        </Button>
      </div>
    </div>
  )
}
