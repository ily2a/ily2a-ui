#!/bin/bash
# Records the Sortable list's clip, three takes, and pushes them to the branch clip-takes. Run it from swift/.
set -eo pipefail
phone=$(xcrun simctl list devices available -j | python3 -c "
import json, sys
found = [(d['state'] == 'Booted', d['udid']) for r, ds in json.load(sys.stdin)['devices'].items() if 'iOS-27' in r for d in ds if d['name'] == 'iPhone 18 Pro']
print(sorted(found)[-1][1])")
xcrun simctl bootstatus "$phone" -b
build=$(mktemp -d)
takes=$(mktemp -d)
xcodebuild build-for-testing -project Playground.xcodeproj -scheme Playground -destination "id=$phone" -derivedDataPath "$build" 2>&1 | grep -E 'error|\*\*'
for take in 1 2 3; do
  xcrun simctl io "$phone" recordVideo --codec hevc --force "$takes/take$take.mov" & video=$!
  xcodebuild test-without-building -project Playground.xcodeproj -scheme Playground -derivedDataPath "$build" \
    -destination "id=$phone" -parallel-testing-enabled NO -only-testing:UITests/ClipTests/testSortable 2>&1 | grep -E 'error:|Test Case|\*\*' || true
  kill -INT $video || true
  wait $video || true
done
ls -la "$takes"
# A branch of its own, with nothing but the takes. Written straight into this copy's git, so its files and its branch stay as they are.
tree=$(for file in "$takes"/*.mov; do printf '100644 blob %s\t%s\n' "$(git hash-object -w "$file")" "$(basename "$file")"; done | git mktree)
commit=$(git -c user.name=clip -c user.email=clip@localhost commit-tree "$tree" -m "Temporary: the clip's takes")
git push -f origin "$commit:refs/heads/clip-takes"
echo "DONE: the takes are on the branch clip-takes."
