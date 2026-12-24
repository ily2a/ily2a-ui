#!/bin/bash
# Temporary: tests what stands in the shared panel, picks a file in Files, looks at panels in a sheet, then installs every item in an
# empty app. Each part goes on the branch three-shots as soon as it's done. Run it from swift/.
set -o pipefail
# A run that was stopped can leave its script, its builds, and its server behind.
for old in $(pgrep -f '^(/bin/)?bash (film|install-test)\.sh'); do [ "$old" = $$ ] || kill -9 "$old" 2>/dev/null; done
pkill -9 -f 'xcodebuild .*Playground' 2>/dev/null; pkill -9 -f 'shadcn@latest' 2>/dev/null
lsof -ti tcp:3199 -sTCP:LISTEN 2>/dev/null | xargs kill -9 2>/dev/null
git clean -fdq -- Playground UITests Components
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
branch=${SHOTS:-three-shots}; parts=${PARTS:-tests look install}; ios=${IOS:-iOS-27}
log=$(mktemp); exec > >(tee "$log") 2>&1
echo "== commit $(git log -1 --format=%h)"
out=${OUT:-$(mktemp -d)}; build=$(mktemp -d); mkdir -p "$out/shots"
send() {
  echo "== $1"; sleep 1; cp "$log" "$out/results.txt"
  [ "$branch" = none ] && return
  tree=$( { printf '100644 blob %s\tresults.txt\n' "$(git hash-object -w "$log")"; for file in "$out"/shots/*; do [ -f "$file" ] && printf '100644 blob %s\t%s\n' "$(git hash-object -w "$file")" "$(basename "$file")"; done; } | git mktree)
  commit=$(git -c user.name=clip -c user.email=clip@localhost commit-tree "$tree" -m "Temporary: $1")
  within 120 git push -qf origin "$commit:refs/heads/$branch" && echo "saved on $branch"
}
phone=$(xcrun simctl list devices available -j | IOS=$ios python3 -c "
import json, os, sys
names = ['iPhone 17 Pro', 'iPhone 18 Pro']
found = [(names.index(d['name']), d['state'] == 'Booted', d['udid']) for r, ds in json.load(sys.stdin)['devices'].items() if os.environ['IOS'] in r for d in ds if d['name'] in names]
print(sorted(found)[-1][2])")
echo "== phone $phone"
xcrun simctl shutdown "$phone" 2>/dev/null; within 300 xcrun simctl bootstatus "$phone" -b > /dev/null
# The first word names the log. Any others are settings.
compile() { name=$1; shift; within 900 xcodebuild build-for-testing -project Playground.xcodeproj -scheme Playground -destination "id=$phone" -derivedDataPath "$build" "$@" > "$out/$name.log" 2>&1; }
# Runs the tests named after the first word, which names the result, and keeps their pictures.
use() {
  result=$1; shift; only=(); for test in "$@"; do only+=("-only-testing:UITests/$test"); done
  within 900 xcodebuild test-without-building -project Playground.xcodeproj -scheme Playground -derivedDataPath "$build" -destination "id=$phone" \
    -parallel-testing-enabled NO -resultBundlePath "$out/$result.xcresult" "${only[@]}" 2>&1 | grep --line-buffered -E 'AUDIT|LOOK|error:|Test Case.*(passed|failed|skipped)|\*\*|Executed'
  mkdir -p "$out/$result"
  xcrun xcresulttool export attachments --path "$out/$result.xcresult" --output-path "$out/$result" > /dev/null
  python3 - "$out" "$result" <<'PY'
import json, re, subprocess, sys
out, result = sys.argv[1:]
for test in json.load(open(f"{out}/{result}/manifest.json")):
    for shot in test.get("attachments", []):
        name = re.sub(r"_\d+_[0-9A-F-]{36}", "", shot["suggestedHumanReadableName"]).rsplit(".", 1)[0]
        source = f"{out}/{result}/{shot['exportedFileName']}"
        if source.lower().endswith((".png", ".jpg", ".jpeg", ".heic")):
            subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "80", "-Z", "1311", source, "--out", f"{out}/shots/{name}.jpg"], capture_output=True)
PY
}
echo "== build"
if ! compile build; then
  grep -E 'error:|LOOK|\*\*' "$out/build.log" | sort -u
  send "the build failed"; exit 1
fi
grep -E 'warning:' "$out/build.log" | grep -E 'Components/' | sort -u | head -40
if [[ $parts == *tests* ]]; then
echo "== tests"
# The first launch on a phone just started can take longer than a test waits.
xcrun simctl install "$phone" "$build/Build/Products/Debug-iphonesimulator/Playground.app"; xcrun simctl launch "$phone" net.ily2a.playground; sleep 20
xcrun simctl terminate "$phone" net.ily2a.playground
names=(); for test in ${TESTS:-testPopoverClosesAtOnce testPopoverOpensItself testPopoverTurns testPopover testPopoverSettings testLatestRightToLeft testLatestLargeText testDate testMonthPicker testMenu testHeldMenu testTime testColor}; do names+=("PlaygroundTests/$test"); done
use tests "${names[@]}"
send "part 1 of 3: the tests"
fi
if [[ $parts == *look* ]]; then
echo "== look"
cp look/Probes.swift Playground/ThreeClips.swift; cp look/BlinkPanel.swift Playground/; cp look/LookTests.swift UITests/
# A file under On My iPhone, as if it had been saved there. Files makes the place the first time it opens.
within 60 xcrun simctl launch "$phone" com.apple.DocumentsApp > /dev/null 2>&1; sleep 10; xcrun simctl terminate "$phone" com.apple.DocumentsApp > /dev/null 2>&1
paper=
for plist in "$HOME/Library/Developer/CoreSimulator/Devices/$phone/data/Containers/Shared/AppGroup"/*/.com.apple.mobile_container_manager.metadata.plist; do
  id=$(plutil -extract MCMMetadataIdentifier raw "$plist" 2>/dev/null)
  [[ $id == *FileProvider.LocalStorage* ]] || continue
  place="$(dirname "$plist")/File Provider Storage"; mkdir -p "$place"; paper="$place/Contract.pdf"; head -c 5000 /dev/zero > "$paper"
  echo "LOOK storage $id: $(ls "$(dirname "$plist")" | tr '\n' ' ')/ $(ls "$place" | tr '\n' ' ')"
done
[ -n "$paper" ] || echo "LOOK storage: none found"
if compile look INFOPLIST_KEY_UIFileSharingEnabled=YES INFOPLIST_KEY_LSSupportsOpeningDocumentsInPlace=YES; then use look LookTests; else grep -E 'error:|LOOK' "$out/look.log" | sort -u | head -20; fi
[ -n "$paper" ] && rm -f "$paper"
rm -f Playground/BlinkPanel.swift UITests/LookTests.swift; git checkout -q -- Playground/ThreeClips.swift
send "part 2 of 3: a file from Files, and panels in a sheet"
fi
if [[ $parts == *install* ]]; then
echo "== install"
for try in 1 2; do
  lsof -ti tcp:3199 -sTCP:LISTEN 2>/dev/null | xargs kill -9 2>/dev/null
  within 480 bash install-test.sh > "$out/install.log" 2>&1; [ $? = 124 ] || break
  echo "LOOK try $try of the install hung. Its last lines:"; grep -v LOOK "$out/install.log" | tail -4
  grep LOOK "$out/install.log"
done
grep -E 'error|warning:.*Ily2a|Every item' "$out/install.log" | sort -u | tail -40
send "part 3 of 3: the install"
fi
echo "FINISHED: everything is on $branch. You can close this."
