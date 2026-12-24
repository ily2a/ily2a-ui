// node still.cjs <sharp folder> <public/ios> <names…>: the video, and its first frame as the picture that shows before it.
const sharp = require(process.argv[2] + '/node_modules/sharp'), fs = require('fs'), [to, ...names] = process.argv.slice(3)
;(async () => { for (const n of names) {
  const was = await sharp(fs.readFileSync(`${to}/${n}.webp`)).metadata(), size = fs.statSync(`${to}/${n}.mp4`).size
  const still = await sharp(fs.readFileSync(`new/${n}-first.png`)).webp({ quality: 85 }).toBuffer()
  fs.writeFileSync(`${to}/${n}.webp`, still); fs.copyFileSync(`new/${n}.mp4`, `${to}/${n}.mp4`)
  const now = await sharp(still).metadata(); console.log(n, `${was.width}x${was.height} -> ${now.width}x${now.height}`, `${size} -> ${fs.statSync(`${to}/${n}.mp4`).size} bytes`)
} })().catch(e => { console.error(String(e)); process.exit(1) })
