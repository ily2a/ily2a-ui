# The kit

How the SwiftUI components are tested and filmed on a Mac, kept off `main`. Nothing runs from this folder: copy what you need onto a
branch made from `main`, push that, and run it there. Last used on 2026-12-25, for the languages that read from the right.

## One paste, then only pushes

The Mac is Grok's: a chat with macOS picked, where this repository is cloned. Never GitHub's, which are slow. On your branch, put `film.sh`
and `jobs` in `swift/`, and set the names at the top of `film.sh`. Push it, then paste this in the chat, once:

    Run this exactly as it is, once, and wait for it to end. Don't change any code, and don't repeat its output: just say "done" when it's finished.

    cd ~/agent/repos/ily2a-ui && git fetch origin swift-right && git checkout -f -B swift-right FETCH_HEAD && cd swift && bash film.sh > ~/film.log 2>&1; head -n 1 ~/film.log; tail -n 1 ~/film.log

    The first line should say: == commit <yours>

After every part, and for an hour after the last one, `film.sh` looks for a newer commit on your branch and starts over with that. So nobody
has to paste anything again: push a fix, with the parts still to run in `jobs`. A file `swift/stop` on the branch ends it. For another paste,
name another log.

`jobs` is one line, in this order:

- `new`: the tests in `fresh`, at the top of the parts. `some:testDate,testZoom`: these.
- `old`, or `old:testDate`: the same, on the components as they were at `before`. A test that passes there proves nothing.
- `clips:Chart`: films `testFilmChart`. `look`: pictures of every page. `film`: what moves.
- `install`: every item, in an empty Xcode app. About 3 minutes.
- `all`: every row of `.github/workflows/swift.yml`, then Reduce Motion, then what failed, once more. About 41 minutes.

Each part lands on the branch `three-shots` as soon as it's done, its log and its pictures. `tools/take.sh` fetches it.
Nothing of this goes on `main`: take the branches away when you're done.

## What's here

- `PlaygroundApp.diff`: gives the playground its `-clip` setting, which opens a scene on its own. The scenes need it.
- `scenes-1`: Popover, Dropdown menu, Date picker, Time input, Select, Dialog, Alert dialog, and Image zoom, as their videos show them.
  `scenes-2`: the first ones of Popover, File upload, and Chart. `scenes-3`: File upload's, and one that times its ring.
  Of each, `ThreeClips.swift` goes in `swift/Playground` and `ThreeClipTests.swift` in `swift/UITests`. `record.sh` records them.
- `scenes-4`: the Chart's video, and pages that measure: where a row opens, where drawn words stand, which way a turn goes. `LookTests.swift`
  goes in `swift/UITests`. It has the tests of `look`, `film`, and `clips`.
- `look`: a file picked in Files (`files.sh` puts one there), a panel closed at once, panels in a sheet.
- `examples/ThreeExamples.swift`: every example on the pages of Popover, File upload, and Chart, to build. `tools/examples.cjs` compares it with the pages.
- `tools`: `take.sh` fetches the results. `compare.py` says which pictures changed, and `grid.py` lays them side by side. `cut.js` cuts the
  recordings, `still.cjs` puts a video and its first frame in `public/ios`, and `marks.js` times a file's ring in one. `live.cjs` checks the
  live site against the code. `shots.cjs` and `wide.cjs` lay pictures side by side too, in Node.

## Learned on the way

- Run a new test on the old components as well. One passed there, because its limit was too loose.
- A test that fails halfway can leave the phone on its side for all the ones after it, so `setUp` turns it upright.
- When something is in the wrong place, measure it on a page of its own first, a few ways at once. Two fixes were guesses, and both were wrong.
- An install can hang for good. `film.sh` gives every step a time, says what was running, and tries the install twice. If you write
  another script, take its `within` too.
- A stopped run leaves its `xcodebuild` and its server on port 3199 behind. `film.sh` clears both first.
- The first recording after a start can stand still, so one is thrown away.
