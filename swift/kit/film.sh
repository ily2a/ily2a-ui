#!/bin/bash
# Tests and films the SwiftUI components on a Mac. The file `jobs`, beside it, says which parts to run.
# Each part goes on the branch three-shots as soon as it's done. Between two parts, and for an hour at the end, it looks for something
# newer on its own branch, and starts over with that: nobody has to paste anything again. A file named `stop` ends it. Run it from swift/.
set -o pipefail
# The branch it runs from, the one it leaves its results on, and the commit whose components `old` takes.
mine=swift-right; branch=three-shots; before=a2d302d; ios=${IOS:-iOS-27}
# A run that was stopped can leave its script, its builds, and its server behind.
for old in $(pgrep -f '^(/bin/)?bash (film|install-test)\.sh'); do [ "$old" = $$ ] || kill -9 "$old" 2>/dev/null; done
pkill -9 -f 'xcodebuild .*Playground' 2>/dev/null; pkill -9 -f 'shadcn@latest' 2>/dev/null; pkill -9 -f 'simctl io .* recordVideo' 2>/dev/null
lsof -ti tcp:3199 -sTCP:LISTEN 2>/dev/null | xargs kill -9 2>/dev/null
git clean -fdq -- Playground UITests Components 2>/dev/null
# npm asks its registry again for each of the 60 installs, and one that doesn't answer holds everything up.
export npm_config_prefer_offline=true npm_config_fetch_timeout=60000
# Runs a command. After so many seconds it stops it with all it started, and says what was running.
within() { python3 -c '
import os, signal, subprocess, sys
limit, command = int(sys.argv[1]), sys.argv[2:]
child = subprocess.Popen(command, start_new_session=True)
def stop(*_):
    for sign in (signal.SIGTERM, signal.SIGKILL):
        try: os.killpg(child.pid, sign)
        except OSError: pass
        try: child.wait(10)
        except subprocess.TimeoutExpired: pass
signal.signal(signal.SIGTERM, lambda *_: (stop(), sys.exit(143)))
try: sys.exit(child.wait(limit))
except subprocess.TimeoutExpired:
    print("LOOK stopped after", limit, "seconds:", " ".join(command)[:120], flush=True)
    for line in subprocess.run(["ps", "-Ao", "pgid,etime,command"], capture_output=True, text=True).stdout.splitlines():
        if line.split()[0] == str(child.pid): print("LOOK was running:", line.strip()[:200], flush=True)
    stop()
    sys.exit(124)
' "$@"; }
log=$(mktemp); exec > >(tee "$log") 2>&1
echo "== commit $(git log -1 --format=%h)"
jobs=$(tr '\n' ' ' < jobs); echo "== jobs: $jobs, $(date +%H:%M), $(sysctl -n hw.ncpu) cores, $(($(sysctl -n hw.memsize) / 1073741824)) GB"
# The builds stay from one round to the next, so only what changed is built again.
out=$(mktemp -d); build=$HOME/.ily2a-build; mkdir -p "$out/shots" "$build"
close() { rm -rf "$build" "$build-old"; echo "FINISHED: everything is on $branch. You can close this."; exit 0; }
[ -f stop ] && close
# Something newer on the branch: take it, and start over with what it says.
turn() {
  within 60 git fetch -q origin "$mine" || return 0
  [ "$(git rev-parse FETCH_HEAD)" = "$(git rev-parse HEAD)" ] && return 0
  echo "== newer: $(git log -1 --format=%h FETCH_HEAD)"
  git checkout -q -f -B "$mine" FETCH_HEAD || return 0
  export ROUND=2; exec bash film.sh
}
send() {
  echo "== $1, $(date +%H:%M)"; sleep 1; cp "$log" "$out/results.txt"
  tree=$( { printf '100644 blob %s\tresults.txt\n' "$(git hash-object -w "$out/results.txt")"; for file in "$out"/shots/*; do [ -f "$file" ] && printf '100644 blob %s\t%s\n' "$(git hash-object -w "$file")" "$(basename "$file")"; done; } | git mktree)
  commit=$(git -c user.name=clip -c user.email=clip@localhost commit-tree "$tree" -m "Temporary: $1")
  within 180 git push -qf origin "$commit:refs/heads/$branch" && echo "saved on $branch"
  turn
}
phone=$(xcrun simctl list devices available -j | IOS=$ios python3 -c "
import json, os, sys
names = ['iPhone 17 Pro', 'iPhone 18 Pro']
found = [(names.index(d['name']), d['state'] == 'Booted', d['udid']) for r, ds in json.load(sys.stdin)['devices'].items() if os.environ['IOS'] in r for d in ds if d['name'] in names]
print(sorted(found)[-1][2])")
echo "== phone $phone"
[ -z "$ROUND" ] && xcrun simctl shutdown "$phone" 2>/dev/null
within 300 xcrun simctl bootstatus "$phone" -b > /dev/null
# The first word names the log. Any others are settings.
compile() { name=$1; shift; within 900 xcodebuild build-for-testing -project Playground.xcodeproj -scheme Playground -destination "id=$phone" -derivedDataPath "$build" "$@" < /dev/null > "$out/$name.log" 2>&1; }
# Runs the tests named after the first word, which names the result, and keeps their pictures, with $prefix before their names.
use() {
  result=$1; shift; only=(); for test in "$@"; do only+=("-only-testing:UITests/PlaygroundTests/$test"); done
  rm -rf "$out/$result.xcresult" "$out/$result"
  within 1500 xcodebuild test-without-building -project Playground.xcodeproj -scheme Playground -derivedDataPath "$build" -destination "id=$phone" \
    -parallel-testing-enabled NO -resultBundlePath "$out/$result.xcresult" "${only[@]}" < /dev/null 2>&1 | grep --line-buffered -E 'AUDIT|LOOK|GRID|error:|Test Case.*(passed|failed|skipped)|\*\*|Executed'
  mkdir -p "$out/$result"
  xcrun xcresulttool export attachments --path "$out/$result.xcresult" --output-path "$out/$result" > /dev/null
  python3 - "$out" "$result" "$prefix" <<'PY'
import json, re, subprocess, sys
out, result, prefix = sys.argv[1:]
held = {}
for test in json.load(open(f"{out}/{result}/manifest.json")):
    for shot in test.get("attachments", []):
        name = re.sub(r"_\d+_[0-9A-F-]{36}", "", shot["suggestedHumanReadableName"]).rsplit(".", 1)[0]
        # Several are only named "held": by their test, and in order.
        if name == "held":
            which = test.get("testIdentifier", "test").split("/")[-1].strip("()")
            held[which] = held.get(which, 0) + 1
            name = f"held-{which}-{held[which]}"
        source = f"{out}/{result}/{shot['exportedFileName']}"
        if source.lower().endswith((".png", ".jpg", ".jpeg", ".heic")):
            subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "80", "-Z", "1311", source, "--out", f"{out}/shots/{prefix}{name}.jpg"], capture_output=True)
PY
}
# The recorder doesn't always stop when it's asked: 30 seconds to finish the file.
finish() {
  kill -INT "$1" 2>/dev/null
  for _ in $(seq 30); do kill -0 "$1" 2>/dev/null || break; sleep 1; done
  kill -9 "$1" 2>/dev/null; wait "$1" 2>/dev/null
}
# The tests that failed since a line of the log, once each.
again() { sleep 1; tail -n "+$1" "$log" | grep -E 'Test Case.*failed' | grep -oE 'test[A-Z][A-Za-z]+' | sort -u | tr '\n' ' '; }
still() { xcrun simctl spawn "$phone" defaults write com.apple.Accessibility ReduceMotionEnabled -bool "$1"; }
# What `new` and `old` run: put the tests you just wrote here.
fresh="testRightPanels testRightZoom testRightItem testRightRating testRightPulls testRightCarousel testRightCarouselTurns testRightCropper testRightFills testRightOrder testRightWheels testRightMiddle testRightLetters testDateTurns testChartTotalShows"

echo "== build"
if compile build; then
  grep -E 'warning:' "$out/build.log" | grep -E 'Components/|UITests/|Playground/' | sort -u | cut -c1-260 | head -40
  echo "== warm"
  # The first launch on a phone just started can take longer than a test waits.
  xcrun simctl install "$phone" "$build/Build/Products/Debug-iphonesimulator/Playground.app"
  xcrun simctl launch "$phone" net.ily2a.playground; [ -z "$ROUND" ] && sleep 20
  xcrun simctl terminate "$phone" net.ily2a.playground
else
  grep -E 'error:|LOOK|\*\*' "$out/build.log" | sort -u | cut -c1-400 | head -60
  jobs=; send "the build failed"
fi
for job in $jobs; do
  prefix=
  case $job in
  new)
    echo "== the new tests"; use new $fresh
    send "the new tests" ;;
  # Any others, by name: some:testDate,testZoom
  some:*)
    names=${job#some:}; echo "== $names"; use some ${names//,/ }
    send "some tests" ;;
  look)
    echo "== look"; use look testLookFacts testLookTwo testLookTurned testLookPages
    send "the looks" ;;
  film)
    echo "== film"
    # The first recording after a start can stand still, so one is thrown away.
    xcrun simctl io "$phone" recordVideo --codec hevc --force "$out/first.mov" > /dev/null 2>&1 & sleep 6; finish $!
    xcrun simctl io "$phone" recordVideo --codec hevc --force "$out/shots/moves.mov" > /dev/null 2>&1 & video=$!
    sleep 3; use moves testLookMoves; finish $video; ls -la "$out/shots/moves.mov"
    send "what moves" ;;
  # The docs' videos, by scene: clips:Chart
  clips:*)
    names=${job#clips:}; echo "== clips: $names"
    xcrun simctl io "$phone" recordVideo --codec hevc --force "$out/first.mov" > /dev/null 2>&1 & sleep 6; finish $!
    for scene in ${names//,/ }; do
      xcrun simctl io "$phone" recordVideo --codec hevc --force "$out/shots/$scene.mov" > /dev/null 2>&1 & video=$!
      sleep 2; use "clip-$scene" "testFilm$scene"; finish $video; ls -la "$out/shots/$scene.mov"
    done
    send "the videos" ;;
  # The same tests on the components as they were: one that passes there proves nothing. Some of them by name: old:testDate,testZoom
  old|old:*)
    list=${job#old}; list=${list#:}; list=${list//,/ }; list=${list:-$fresh}
    echo "== on the components of $before: $list"
    git cat-file -e "$before" 2>/dev/null || within 120 git fetch -q origin main
    git checkout -q "$before" -- Components
    if build=$build-old compile old; then prefix=old-; build=$build-old use old $list; else grep -E 'error:' "$out/old.log" | sort -u | cut -c1-400 | head; fi
    git checkout -q -f HEAD -- Components
    # The phone has the old app by now.
    xcrun simctl install "$phone" "$build/Build/Products/Debug-iphonesimulator/Playground.app"
    send "the new tests on the old components" ;;
  all)
    from=$(wc -l < "$log" | tr -d ' ')
    IFS=$'\n'; rows=($(grep -oE 'name: [a-z ]+, tests: [A-Za-z ]+' ../.github/workflows/swift.yml)); unset IFS
    for row in "${rows[@]}"; do
      name=${row#name: }; name=${name%%,*}; list=${row#*tests: }
      [ "$name" = "right to left" ] && continue
      echo "== all, $name"; use "all-$name" $list
      send "all the tests, up to $name"
    done
    echo "== all, with Reduce Motion"; still true; use all-still testReduceMotion; still false
    failed=$(again "$((from + 1))")
    if [ -n "$failed" ]; then echo "== once more: $failed"; prefix=again-; use again $failed; fi
    send "all the tests" ;;
  install)
    echo "== install"
    for try in 1 2; do
      lsof -ti tcp:3199 -sTCP:LISTEN 2>/dev/null | xargs kill -9 2>/dev/null
      within 480 bash install-test.sh < /dev/null > "$out/install.log" 2>&1; [ $? = 124 ] || break
      echo "LOOK try $try of the install hung. Its last lines:"; grep -v LOOK "$out/install.log" | tail -4
      grep LOOK "$out/install.log"
    done
    grep -E 'error|warning:.*Ily2a|Every item' "$out/install.log" | sort -u | tail -40
    send "the install" ;;
  esac
done
send "everything asked for"
echo "== waiting for something newer"
for _ in $(seq 180); do sleep 20; turn; done
close
