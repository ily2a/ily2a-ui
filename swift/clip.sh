#!/bin/bash
# Records the docs' videos, a group of components at a time, and pushes them to the branch clip-takes. Run it from swift/.
# For some groups only: bash clip.sh test3Fields test5Panels
set -eo pipefail
groups=("$@")
[ $# -gt 0 ] || groups=(test1Controls test2Choices test3Fields test4Typing test5Panels test6Dates test7Pictures test8Alone test9Chat testSelect testNew1Rows testNew2Fields testNew3Pictures)
phone=$(xcrun simctl list devices available -j | python3 -c "
import json, sys
found = [(d['state'] == 'Booted', d['udid']) for r, ds in json.load(sys.stdin)['devices'].items() if 'iOS-27' in r for d in ds if d['name'] == 'iPhone 18 Pro']
print(sorted(found)[-1][1])")
# A fresh start: an alert left open by a run before would be in the video.
xcrun simctl shutdown "$phone" 2>/dev/null || true
xcrun simctl bootstatus "$phone" -b
build=$(mktemp -d)
takes=$(mktemp -d)
echo "Building…"
if ! xcodebuild build-for-testing -project Playground.xcodeproj -scheme Playground -destination "id=$phone" -derivedDataPath "$build" > "$takes/build.log" 2>&1; then
  grep -E 'error:|\*\*' "$takes/build.log" | sort -u
  exit 1
fi
rm "$takes/build.log"
# The first recording after a start can stand still, so one is thrown away while the app opens.
xcrun simctl install "$phone" "$build/Build/Products/Debug-iphonesimulator/Playground.app"
xcrun simctl io "$phone" recordVideo --codec hevc --force "$build/warm.mov" & video=$!
xcrun simctl launch "$phone" net.ily2a.playground
sleep 25
kill -INT $video || true
wait $video || true
xcrun simctl terminate "$phone" net.ily2a.playground || true
for group in "${groups[@]}"; do
  xcrun simctl io "$phone" recordVideo --codec hevc --force "$takes/$group.mov" & video=$!
  sleep 2
  xcodebuild test-without-building -project Playground.xcodeproj -scheme Playground -derivedDataPath "$build" \
    -destination "id=$phone" -parallel-testing-enabled NO -only-testing:"UITests/ClipTests/$group" 2>&1 | grep -E 'error:|Test Case|\*\*' | tee -a "$takes/log.txt" || true
  kill -INT $video || true
  wait $video || true
done
ls -la "$takes"
# A branch of its own, with nothing but the takes. Written straight into this copy's git, so its files and its branch stay as they are.
tree=$(for file in "$takes"/*; do printf '100644 blob %s\t%s\n' "$(git hash-object -w "$file")" "$(basename "$file")"; done | git mktree)
commit=$(git -c user.name=clip -c user.email=clip@localhost commit-tree "$tree" -m "Temporary: the clips' takes")
git push -f origin "$commit:refs/heads/clip-takes"
echo "DONE: the takes are on the branch clip-takes."
