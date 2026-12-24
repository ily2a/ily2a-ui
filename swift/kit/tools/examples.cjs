// node examples.cjs <file the Mac compiled> <address>: each Swift example on the three pages, against the code that was built.
const fs = require('fs')
const bare = l => l.replace(/^(private |nonisolated |fileprivate |@MainActor )+/, '')
;(async () => {
  const built = fs.readFileSync(process.argv[2], 'utf8').replace(/\r/g, '').split('\n').map(l => bare(l.trim())).filter(Boolean)
  for (const n of ['popover', 'file-upload', 'chart']) {
    const md = (await (await fetch(`${process.argv[3]}/docs/components/${n}/swiftui.md`)).text()).replace(/\r/g, '')
    const blocks = [...md.matchAll(/```swift[^\n]*\n([\s\S]*?)\n```/g)].map(m => m[1])
    if (!blocks.length) console.log(n, 'NO EXAMPLES FOUND')
    blocks.forEach((b, i) => {
      const lines = b.split('\n').map(l => bare(l.trim())).filter(l => l && !/^import /.test(l) && !/^struct ContentView/.test(l))
      const missing = lines.filter(l => !built.includes(l))
      console.log(`${n} ${i + 1} of ${blocks.length}: ${lines.length} lines, ${missing.length ? 'NOT compiled as written:\n     ' + missing.join('\n     ') : 'all compiled'}`)
    })
  }
})()
