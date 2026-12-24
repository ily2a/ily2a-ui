// node shots.cjs <sharp folder> <out> <names…>: test pictures side by side, with their names.
const sharp = require(process.argv[2] + '/node_modules/sharp'), [out, ...names] = process.argv.slice(3), W = 300
;(async () => {
  const cells = []
  for (const n of names) { const b = await sharp(`tests/${n}.jpg`).resize({ width: W }).toBuffer({ resolveWithObject: true }); cells.push({ n, b: b.data, h: b.info.height }) }
  const H = Math.max(...cells.map(c => c.h)) + 26, cols = Math.min(6, cells.length), rows = Math.ceil(cells.length / cols)
  const parts = cells.flatMap((c, i) => { const x = (i % cols) * (W + 8), y = Math.floor(i / cols) * H; return [{ input: Buffer.from(`<svg width="${W}" height="24"><text x="4" y="17" font-family="Arial" font-size="15" fill="white">${c.n}</text></svg>`), left: x, top: y }, { input: c.b, left: x, top: y + 24 }] })
  await sharp({ create: { width: cols * (W + 8), height: rows * H, channels: 3, background: '#333' } }).composite(parts).jpeg({ quality: 82 }).toFile(out)
  console.log(out, cols * (W + 8), rows * H)
})()
