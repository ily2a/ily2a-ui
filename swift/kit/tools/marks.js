// node marks.js <ffmpeg> <Quick.mov> [y of each row's middle, in points]: what each row's mark shows, frame by frame.
// The mark is 20 points wide, 34 from the left. It says when a file, a ring, a red file, and a tick start and end.
const { execFileSync, spawnSync } = require('child_process'), [FF, file, ...ys] = process.argv.slice(2)
const info = spawnSync(FF, ['-hide_banner', '-i', file, '-vf', 'showinfo', '-fps_mode', 'passthrough', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 30 }).stderr
const times = [...info.matchAll(/pts_time:(-?[\d.]+)/g)].map(m => +m[1])
const W = 22, rows = ys.map(Number)
const looks = rows.map(y => { const d = execFileSync(FF, ['-hide_banner', '-v', 'error', '-i', file, '-vf', `crop=${W * 3}:${W * 3}:${33 * 3}:${Math.round((y - 11) * 3)},scale=${W}:${W}:flags=area`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 30 }), S = W * W * 3
  return Array.from({ length: d.length / S | 0 }, (_, f) => { let red = 0, light = 0, mid = 0
    for (let i = 0; i < W * W; i++) { const [r, g, b] = [d[f * S + i * 3], d[f * S + i * 3 + 1], d[f * S + i * 3 + 2]]; if (r > 120 && r - g > 60) red++; else if (r > 60 && b > g + 6 && b > 80) light++; else if (g > 50 && b > 50) mid++ }
    return { red, light, mid } }) })
looks.forEach((l, k) => { console.log(`row ${k + 1}`); let last = ''
  l.forEach((v, f) => { const now = v.red > 12 ? 'red file' : v.light > 12 ? 'ring or tick' : v.mid > 12 ? 'file' : 'nothing'; if (now !== last) { console.log(`  ${times[f]?.toFixed(3)}s ${now} (${v.red}/${v.light}/${v.mid})`); last = now } }) })
