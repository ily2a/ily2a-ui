#!/bin/bash
# Temporary: records the docs' videos of what opens over the page, tests those components again, and puts each part on the
# branch three-shots as soon as it's done. Run it from swift/.
set -o pipefail
branch=${SHOTS:-three-shots}; parts=${PARTS:-videos tests}; ios=${IOS:-iOS-27}
log=$(mktemp); exec > >(tee "$log") 2>&1
echo "== commit $(git log -1 --format=%h)"
out=${OUT:-$(mktemp -d)}; build=$(mktemp -d); mkdir -p "$out/shots"
send() {
  echo "== $1"; sleep 1; cp "$log" "$out/results.txt"
  [ "$branch" = none ] && return
  tree=$( { printf '100644 blob %s\tresults.txt\n' "$(git hash-object -w "$log")"; for file in "$out"/shots/*; do [ -f "$file" ] && printf '100644 blob %s\t%s\n' "$(git hash-object -w "$file")" "$(basename "$file")"; done; } | git mktree)
  commit=$(git -c user.name=clip -c user.email=clip@localhost commit-tree "$tree" -m "Temporary: $1")
  git push -qf origin "$commit:refs/heads/$branch" && echo "saved on $branch"
}
phone=$(xcrun simctl list devices available -j | IOS=$ios python3 -c "
import json, os, sys
names = ['iPhone 17 Pro', 'iPhone 18 Pro']
found = [(names.index(d['name']), d['state'] == 'Booted', d['udid']) for r, ds in json.load(sys.stdin)['devices'].items() if os.environ['IOS'] in r for d in ds if d['name'] in names]
print(sorted(found)[-1][2])")
echo "== phone $phone"
xcrun simctl shutdown "$phone" 2>/dev/null; xcrun simctl bootstatus "$phone" -b > /dev/null
echo "== build"
if ! xcodebuild build-for-testing -project Playground.xcodeproj -scheme Playground -destination "id=$phone" -derivedDataPath "$build" > "$out/build.log" 2>&1; then
  grep -E 'error:|\*\*' "$out/build.log" | sort -u
  send "the build failed"; exit 1
fi
grep -E 'warning:' "$out/build.log" | grep -E 'Components/|Three' | sort -u | head -40
# The recorder doesn't always stop when asked: it gets 30 seconds to finish the file.
finish() {
  kill -INT "$1" 2>/dev/null
  for _ in $(seq 60); do kill -0 "$1" 2>/dev/null || break; sleep 0.5; done
  kill -9 "$1" 2>/dev/null && echo "the recorder had to be stopped"
  wait "$1" 2>/dev/null
}
warm() { xcrun simctl install "$phone" "$build/Build/Products/Debug-iphonesimulator/Playground.app"; xcrun simctl launch "$phone" net.ily2a.playground; sleep 20; }
film() {
  for scene in "$@"; do
    xcrun simctl io "$phone" recordVideo --codec hevc --force "$out/shots/$scene.mov" > /dev/null 2>&1 & video=$!
    sleep 2
    xcodebuild test-without-building -project Playground.xcodeproj -scheme Playground -derivedDataPath "$build" -destination "id=$phone" \
      -parallel-testing-enabled NO -only-testing:"UITests/ThreeClipTests/test$scene" 2>&1 | grep --line-buffered -E 'error:|Test Case.*(passed|failed)|\*\*'
    finish $video
  done
}
if [[ $parts == *videos* ]]; then
echo "== videos"
# The first recording after a start can stand still, so one is thrown away while the app opens.
xcrun simctl io "$phone" recordVideo --codec hevc --force "$build/warm.mov" > /dev/null 2>&1 & video=$!
warm; finish $video
xcrun simctl terminate "$phone" net.ily2a.playground
film Popover
send "part 1 of 3: the Popover's video"
film Menu Date Time Select Dialog Confirm Zoom Starts
send "part 2 of 3: the other seven videos"
fi
if [[ $parts == *tests* ]]; then
echo "== tests"
xcrun simctl shutdown "$phone" 2>/dev/null; xcrun simctl bootstatus "$phone" -b > /dev/null
warm; xcrun simctl terminate "$phone" net.ily2a.playground
only=(); for test in ${TESTS:-testPopover testPopoverSettings testLatestLargeText testMenu testHeldMenu testDate testMonthPicker testTime testColor testSelect testDialog testConfirm testZoom testZoomSharpens testLightPhone testPromptPhotos testUploadPhotos}; do only+=("-only-testing:UITests/PlaygroundTests/$test"); done
xcodebuild test-without-building -project Playground.xcodeproj -scheme Playground -derivedDataPath "$build" -destination "id=$phone" \
  -parallel-testing-enabled NO -resultBundlePath "$out/result.xcresult" ${AGAIN:+-retry-tests-on-failure -test-iterations 2} "${only[@]}" 2>&1 | grep --line-buffered -E 'AUDIT|error:|Test Case.*(passed|failed|skipped)|\*\*|Executed'
mkdir "$out/raw"
xcrun xcresulttool export attachments --path "$out/result.xcresult" --output-path "$out/raw" > /dev/null
python3 - "$out" <<'PY'
import json, re, subprocess, sys
out = sys.argv[1]
for test in json.load(open(f"{out}/raw/manifest.json")):
    for shot in test.get("attachments", []):
        name = re.sub(r"_\d+_[0-9A-F-]{36}", "", shot["suggestedHumanReadableName"]).rsplit(".", 1)[0]
        source = f"{out}/raw/{shot['exportedFileName']}"
        if source.lower().endswith((".png", ".jpg", ".jpeg", ".heic")):
            subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "80", "-Z", "1311", source, "--out", f"{out}/shots/{name}.jpg"], capture_output=True)
PY
send "part 3 of 3: the tests"
fi
echo "FINISHED: everything is on $branch. You can close this."
