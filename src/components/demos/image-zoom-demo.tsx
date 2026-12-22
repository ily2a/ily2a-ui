import { ImageZoom } from "@/registry/image-zoom/image-zoom"

export function ImageZoomDemo() {
  return (
    <ImageZoom caption="The hero's bands, as the case study opens.">
      {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG from this site */}
      <img src="/demo/bands.svg" alt="Six bands of violet, dark at the top and pale below" width={1600} height={1000} className="aspect-[4/3] w-64 rounded-xl object-cover" />
    </ImageZoom>
  )
}
