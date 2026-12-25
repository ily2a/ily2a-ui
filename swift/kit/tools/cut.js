// node cut.js <ffmpeg> <folder with the .mov files> <out folder> [names…]
// Finds where each recording starts and ends (the dot blinks only while the app is on), then cuts it as the live videos are:
// 48 frames before the first move, a pause of a second at most, and a second of rest at the end.
// The recorder's frames come at uneven times. Each picture that's new gets a frame of its own out of the 60, so none is dropped.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process')
const [FF, from, to, ...only] = process.argv.slice(2), W = 134, H = 292, N = W * H, S = 9
const CLIPS = {
  chart: { file: 'Chart', h: 1782 },
  "file-upload": { file: "Upload", h: 892 },
  popover: { file: 'Popover', look: 172 }, 'dropdown-menu': { file: 'Menu', h: 1108 }, 'date-picker': { file: 'Date', h: 1640 },
  'time-input': { file: 'Time', h: 1108 }, select: { file: 'Select', h: 702 }, dialog: { file: 'Dialog', h: 1406, top: 1216 },
  'alert-dialog': { file: 'Confirm', h: 630, top: 1036 }, 'image-zoom': { file: 'Zoom', h: 2622, top: 0 },
}
const run = (args, level = 'error') => new Promise((ok, no) => {
  const p = spawn(FF, ['-hide_banner', '-v', level, '-y', ...args], { stdio: ['ignore', 'pipe', 'pipe'] }), out = [], err = []
  p.stdout.on('data', d => out.push(d)); p.stderr.on('data', d => err.push(d))
  p.on('close', c => c ? no(new Error(Buffer.concat(err).toString().slice(-600))) : ok({ out: Buffer.concat(out), err: Buffer.concat(err).toString() }))
})
async function one([name, c]) {
  const file = path.join(from, c.file + '.mov'), lines = []
  if (!fs.existsSync(file)) return [`${name}: no ${c.file}.mov`]
  if (!fs.existsSync(file + '.json')) {
    const { out, err } = await run(['-i', file, '-vf', `scale=${W}:${H}:flags=area,format=gray,showinfo`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], 'info')
    fs.writeFileSync(file + '.gray', out); fs.writeFileSync(file + '.json', JSON.stringify([...err.matchAll(/pts_time:(-?[\d.]+)/g)].map(m => Math.max(0, +m[1]))))
  }
  const d = fs.readFileSync(file + '.gray'), times = JSON.parse(fs.readFileSync(file + '.json')), raw = d.length / N | 0
  // Some can carry a wrong time, early or late, though they are in order in the file. The longest run of times that never go back is right,
  // and the others take the time of the right one before them.
  const best = [], from1 = Array(raw).fill(-1)
  for (let i = 0; i < raw; i++) { let lo = 0, hi = best.length; while (lo < hi) { const m = lo + hi >> 1; if (times[best[m]] <= times[i]) lo = m + 1; else hi = m } from1[i] = lo ? best[lo - 1] : -1; best[lo] = i }
  const good = new Set(); for (let i = best.at(-1); i >= 0; i = from1[i]) good.add(i)
  if (good.size < raw) lines.push(`${name}: ${raw - good.size} of ${raw} pictures had a wrong time`)
  for (let i = 0, t = 0; i < raw; i++) { if (good.has(i)) t = times[i]; else times[i] = t }
  if (times.length !== raw) return [`${name}: ${raw} pictures but ${times.length} times`]
  const top0 = c.top ?? 186, y0 = c.top ? Math.floor(c.top / S) : c.top === 0 ? 9 : 24, y1 = Math.min(H, c.h ? Math.ceil((top0 + c.h) / S) : c.look ?? H)
  const far = (p, q, least) => { let s = 0; for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { const v = Math.abs(d[p * N + y * W + x] - d[q * N + y * W + x]); if (v > least) s += v } return s }
  // Which of the recorder's frames each of the 60 a second shows.
  const show = []; let last = 0, slot = Math.round(times[0] * 60), kept = 1
  for (let i = 1; i < raw; i++) {
    if (!far(i, i - 1, 0)) continue
    const next = Math.max(Math.round(times[i] * 60), slot + 1)
    while (slot < next) show[slot++] = last
    last = i; kept++
  }
  const end = Math.round(times[raw - 1] * 60); while (slot <= end) show[slot++] = last
  for (let s = 0; show[s] === undefined; s++) show[s] = 0
  const n = show.length, late = Math.max(...show.map((i, s) => s / 60 - times[i] < 0 ? times[i] - s / 60 : 0))
  // The dot: 3 points wide, 60 from the left and 20 from the top.
  const near = s => { let lo = 0, hi = raw - 1; while (lo < hi) { const m = lo + hi + 1 >> 1; if (times[m] <= s / 60) lo = m; else hi = m - 1 } return lo }
  const lit = Array.from({ length: n }, (_, s) => { const i = near(s); let v = 0; for (let y = 6; y < 9; y++) for (let x = 19; x < 23; x++) v = Math.max(v, d[i * N + y * W + x]); return v })
  const dot = k => { const w = lit.slice(k, k + 8); return Math.max(...w) - Math.min(...w) > 12 }
  let a = 0; while (a < n - 40 && ![0, 10, 20, 30].every(j => dot(a + j))) a++
  if (a >= n - 40) return [`${name}: the dot never blinks in ${n} frames`]
  let b = n - 1; while (b > a && !dot(b)) b--
  a += 30; b -= 30
  const diff = (p, q) => show[p] === show[q] ? 0 : far(show[p], show[q], 3)
  const mov = []
  for (let k = a + 1; k < b; k++) if (diff(k, k - 1) > 12) { const l = mov.at(-1); if (l && k - l[1] <= 6) l[1] = k; else mov.push([k, k]) }
  if (!mov.length) return [`${name}: nothing moves between ${a} and ${b}`]
  const at = (k, x, y) => d[show[k] * N + y * W + x], bg = at(a, 2, 170), box = [W, H, 0, 0]
  for (let k = a; k < b; k += 5) for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) if (Math.abs(at(k, x, y) - bg) > 5) { if (x < box[0]) box[0] = x; if (x > box[2]) box[2] = x; if (y < box[1]) box[1] = y; if (y > box[3]) box[3] = y }
  const fr = [], cuts = [], add = (p, q) => { for (let k = p; k < q; k++) fr.push(k) }
  add(Math.max(a, mov[0][0] - 48), mov[0][0])
  mov.forEach((x, i) => {
    const nx = mov[i + 1]; add(x[0], x[1] + 1)
    const gap = (nx ? nx[0] : Math.min(b, x[1] + 61)) - x[1] - 1, g = Math.min(gap, 60), h = g >> 1
    if (!nx) add(x[1] + 1, x[1] + 1 + g); else if (gap <= 60) add(x[1] + 1, nx[0]); else { add(x[1] + 1, x[1] + 1 + h); cuts.push([fr.length - 1, x[1] + h, nx[0] - (g - h)]); add(nx[0] - (g - h), nx[0]) }
  })
  const pt = box.map(v => v * 3)
  let top = top0, h = c.h
  if (!h) h = Math.min(2622, Math.round((pt[3] + 20) * 3 / 2) * 2) - top
  lines.push(`${name.padEnd(14)} ${raw} pictures, ${kept} new, at most ${Math.round(late * 1000)}ms early; app from ${(a / 60).toFixed(2)} to ${(b / 60).toFixed(2)}, box ${pt} pt, ${(fr.length / 60).toFixed(2)}s, 1206x${h} from ${top}${c.h && c.h !== h ? ` BUT THE LIVE ONE IS ${c.h} HIGH` : ''}`)
  // Each of the recorder's frames that's shown, once, at the place where it starts.
  const starts = []; fr.forEach((k, j) => { if (!j || show[k] !== show[fr[j - 1]]) starts.push([show[k], j]) })
  const picks = []; for (const [i] of starts) { const l = picks.at(-1); if (l && i === l[1] + 1) l[1] = i; else picks.push([i, i]) }
  const steps = starts.map(([, j], k) => k ? [k, j - starts[k - 1][1]] : null).filter(Boolean)
  // Runs of the same step, so the sum stays short.
  const sum = ['0']; for (let k = 0; k < steps.length;) { let m = k; while (steps[m + 1]?.[1] === steps[k][1]) m++; sum.push(`${steps[k][1]}*clip(N-${steps[k][0] - 1},0,${m - k + 1})`); k = m + 1 }
  const mp4 = path.join(to, name + '.mp4'), graph = path.join(to, name + '.txt')
  fs.writeFileSync(graph, `select='${picks.map(([p, q]) => `between(n,${p},${q})`).join('+')}',settb=1/60,setpts='${sum.join('+')}',fps=60,tpad=stop_mode=clone:stop=${fr.length},trim=end_frame=${fr.length},crop=1206:${h}:0:${top}`)
  await run(['-i', file, '-filter_script:v', graph, '-r', '60', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', mp4])
  fs.unlinkSync(graph)
  await run(['-i', mp4, '-frames:v', '1', '-update', '1', path.join(to, name + '-first.png')])
  // Read back: across every cut, from the last frame to the first, and how far each move is in every frame.
  const sh = Math.round(h / 3), M = 402 * sh, v = (await run(['-i', mp4, '-vf', `scale=402:${sh},format=gray`, '-f', 'rawvideo', '-'])).out, count = v.length / M | 0
  const seam = (p, q) => { let e = 0, m = 0; for (let i = 0; i < M; i++) { const x = Math.abs(v[p * M + i] - v[q * M + i]); if (x > 8) e++; if (x > m) m = x } return `${e}px (most ${m})` }
  lines.push(`  ${count} frames of ${fr.length}; cuts ${cuts.map(([i]) => `${(i / 60).toFixed(2)}s ${seam(i, i + 1)}`).join(', ') || 'none'}; last to first ${seam(count - 1, 0)}`)
  const apart = (p, q) => { let s = 0; for (let i = 0; i < M; i += 3) { const x = Math.abs(v[p * M + i] - v[q * M + i]); if (x > 2) s += x } return s }
  const where = new Map(fr.map((k, j) => [k, j]))
  lines.push(...mov.map(([p, q]) => { const s = where.get(p), e = Math.min(count - 1, where.get(q) + 2), all = apart(s - 1, e) || 1, row = []; for (let k = s; k <= Math.min(e, s + 15); k++) row.push(Math.round(100 * (1 - apart(k, e) / all))); return `  ${(s / 60).toFixed(2)}s: ${row.join(' ')}` }))
  return lines
}
;(async () => {
  fs.mkdirSync(to, { recursive: true })
  const list = Object.entries(CLIPS).filter(([n]) => !only.length || only.includes(n)), t = Date.now()
  const next = async () => { for (let it; it = list.shift();) console.log((await one(it).catch(e => [it[0] + ': ' + (e.stack || e)])).join('\n')) }
  await Promise.all([next(), next(), next()])
  console.log(((Date.now() - t) / 1000).toFixed(0) + 's')
})()
