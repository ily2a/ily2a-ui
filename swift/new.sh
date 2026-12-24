#!/bin/bash
# The fourteen new components, on an iPhone 18 Pro with iOS 27: installs them, tests them, and pushes the screenshots to the
# branch clip-shots. Run it from swift/. For some tests only: bash new.sh testMenu testHold
set -o pipefail
tests=("$@")
[ $# -gt 0 ] || tests=(testTabBar testMenu testHeldMenu testHold testPull testPullLooks testTime testItem testEmpty testVoice testVoiceEar testCompare testStack testStackKeeps testMeter testMarker testColor testActivity testNewLargeText testNewTint testDate testMonthPicker)
echo "== commit $(git log -1 --format=%h)"
phone=$(xcrun simctl list devices available -j | python3 -c "
import json, sys
found = [(d['state'] == 'Booted', d['udid']) for r, ds in json.load(sys.stdin)['devices'].items() if 'iOS-27' in r for d in ds if d['name'] == 'iPhone 18 Pro']
print(sorted(found)[-1][1])")
build=$(mktemp -d); out=$(mktemp -d)
echo "== build"
if ! xcodebuild build-for-testing -project Playground.xcodeproj -scheme Playground -destination "id=$phone" -derivedDataPath "$build" > "$out/build.log" 2>&1; then
  grep -E 'error:|\*\*' "$out/build.log" | sort -u
  echo "== the build failed, so nothing was tested"
  exit 1
fi
grep -E 'warning:' "$out/build.log" | grep -E 'Components/|NewPages' | sort -u | head -40
if [ $# -eq 0 ] || [ -n "$INSTALL" ]; then
  echo "== install"
  bash install-test.sh 2>&1 | grep -E 'error|warning:.*Ily2a|Every item' | sort -u | tail -40
fi
echo "== tests"
# A fresh start: an alert left open by a run before would cover the app.
xcrun simctl shutdown "$phone" 2>/dev/null; xcrun simctl bootstatus "$phone" -b > /dev/null
touch "$out/start"
only=(); for test in "${tests[@]}"; do only+=("-only-testing:UITests/PlaygroundTests/$test"); done
xcodebuild test-without-building -project Playground.xcodeproj -scheme Playground -derivedDataPath "$build" -destination "id=$phone" \
  -parallel-testing-enabled NO -resultBundlePath "$out/result.xcresult" "${only[@]}" 2>&1 | grep -E 'AUDIT|GRID|error:|Test Case.*(passed|failed|skipped)|\*\*|Executed'
echo "== crashes"
find ~/Library/Logs/DiagnosticReports -name 'Playground*.ips' -newer "$out/start" > "$out/crashes"
# None in this run: the last one before it, so its cause is still read.
[ -s "$out/crashes" ] || { echo "none in this run. The last one before:"; ls -t ~/Library/Logs/DiagnosticReports/Playground*.ips 2>/dev/null | head -1 > "$out/crashes"; }
while read -r file; do python3 - "$file" <<'PY'
import json, sys
lines = open(sys.argv[1]).read().split("\n", 1)
crash = json.loads(lines[1])
print(crash.get("captureTime"), crash.get("exception"), crash.get("termination"))
print("asi:", str(crash.get("asi"))[:900])
images = crash.get("usedImages", [])
def show(frames):
    for f in frames[:22]:
        print("  ", images[f["imageIndex"]].get("name"), f.get("symbol", hex(f.get("imageOffset", 0))), f.get("sourceFile", ""), f.get("sourceLine", ""))
if crash.get("lastExceptionBacktrace"):
    print("exception from:"); show(crash["lastExceptionBacktrace"])
for thread in crash.get("threads", []):
    if thread.get("triggered"):
        print("thread:", thread.get("queue") or thread.get("name")); show(thread["frames"])
PY
done < "$out/crashes"
echo "== pictures"
mkdir "$out/raw" "$out/shots"
xcrun xcresulttool export attachments --path "$out/result.xcresult" --output-path "$out/raw" > /dev/null
python3 - "$out" <<'PY'
import json, os, re, subprocess, sys
out = sys.argv[1]
for test in json.load(open(f"{out}/raw/manifest.json")):
    for shot in test.get("attachments", []):
        name = re.sub(r"_\d+_[0-9A-F-]{36}", "", shot["suggestedHumanReadableName"]).rsplit(".", 1)[0]
        source = f"{out}/raw/{shot['exportedFileName']}"
        if source.lower().endswith((".png", ".jpg", ".jpeg", ".heic")):
            subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "80", "-Z", "1311", source, "--out", f"{out}/shots/{name}.jpg"], capture_output=True)
PY
tree=$(for file in "$out"/shots/*; do printf '100644 blob %s\t%s\n' "$(git hash-object -w "$file")" "$(basename "$file")"; done | git mktree)
commit=$(git -c user.name=clip -c user.email=clip@localhost commit-tree "$tree" -m "Temporary: the new components' screenshots")
git push -qf origin "$commit:refs/heads/clip-shots" && echo "$(ls "$out/shots" | wc -l | tr -d ' ') pictures are on clip-shots"
