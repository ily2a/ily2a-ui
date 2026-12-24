# The kit

What tested and recorded the Popover, File upload, and Chart on 2026-12-24, kept for the next time. Nothing here is on `main`,
and nothing of it runs from this folder: copy it onto a branch made from `main`, push that, and run it on a Mac.

- `PlaygroundApp.diff`: gives the playground its `-clip` setting, which opens a scene on its own. Everything below needs it.
- `scenes-1`: Popover, Dropdown menu, Date picker, Time input, Select, Dialog, Alert dialog, and Image zoom, as their videos show them.
  `scenes-2`: the first ones of Popover, File upload, and Chart. `scenes-3`: File upload's, and one that times its ring.
  Of each, `ThreeClips.swift` goes in `swift/Playground` and `ThreeClipTests.swift` in `swift/UITests`.
- `record.sh`: records them. `film.sh`: runs tests, then looks, then the install. Both go in `swift/` and are run from there.
  They leave their results on the branch `three-shots`, a part at a time. `PARTS="tests install"` picks the parts, `TESTS="testPopover"` the tests.
- `look`: for `film.sh`, in `swift/look`. A file picked in Files, a panel closed at once, panels in a sheet. With `-right-to-left`
  in the name: Select and Image zoom as they are and with a fix (`SelectProbe`, `ZoomProbe`), and `PagesTests`, a picture of every older
  page from right to left, which hasn't been run yet. Take the suffix off, and copy the two probes into `Playground` before the build.
- `examples/ThreeExamples.swift`: every example on the three pages, to build. `tools/examples.cjs` compares it with the pages.
- `tools`, in Node: `cut.js` cuts the recordings, `marks.js` times a file's ring in one, `still.cjs` puts a video and its first frame
  in `public/ios`, `shots.cjs` and `wide.cjs` lay the tests' pictures side by side, `live.cjs` checks the live site against the code.

Learned on the way:

- An install can hang for good. `film.sh` gives every step a time, says what was running, and tries the install twice. If you write
  another script, take its `within` too.
- A stopped run leaves its `xcodebuild` and its server on port 3199 behind. `film.sh` clears both first.
- On My iPhone is empty in a new simulator. A file put in the folder of `group.com.apple.FileProvider.LocalStorage`, in
  `File Provider Storage`, shows up in Files. `film.sh` does it.
- The first recording after a start can stand still, so one is thrown away.
