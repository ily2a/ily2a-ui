// node wide.cjs <folder with node_modules> <out> <names…>: pictures of a phone on its side, upright again, two in a row.
const sharp = require(process.argv[2] + '/node_modules/sharp'), [out, ...names] = process.argv.slice(3), W = 760
;(async () => {
  const cells = []
  for (const n of names) {
    const m = await sharp(`tests/${n}.jpg`).metadata()
    let p = sharp(`tests/${n}.jpg`)
    if (m.height > m.width) p = sharp(await p.rotate(-90).toBuffer())
    const b = await p.resize({ width: W }).toBuffer({ resolveWithObject: true })
    console.log(n, m.width, m.height); cells.push({ n, b: b.data, h: b.info.height })
  }
  const H = Math.max(...cells.map(c => c.h)) + 26, rows = Math.ceil(cells.length / 2)
  const parts = cells.flatMap((c, i) => { const x = (i % 2) * (W + 8), y = Math.floor(i / 2) * H; return [{ input: Buffer.from(`<svg width="${W}" height="24"><text x="4" y="17" font-family="Arial" font-size="15" fill="white">${c.n}</text></svg>`), left: x, top: y }, { input: c.b, left: x, top: y + 24 }] })
  await sharp({ create: { width: 2 * (W + 8), height: rows * H, channels: 3, background: '#333' } }).composite(parts).jpeg({ quality: 82 }).toFile(out)
})()
