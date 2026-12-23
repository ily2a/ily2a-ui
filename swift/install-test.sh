#!/bin/bash
# Installs every SwiftUI item into a new, empty Xcode app with stock shadcn, as someone would,
# then builds it with the settings Xcode gives a new project. Run it on a Mac, from swift/.
set -euo pipefail
here=$PWD
work=$(mktemp -d)
trap 'kill "$server" 2>/dev/null || true; rm -rf "${work:?}"' EXIT

mkdir -p "$work/r" "$work/app/Playground" "$work/app/UITests" "$work/app/Components"
npx --yes shadcn@latest build registry.json --output "$work/r"
# The items name each other by their address on the site; here they come from this computer.
sed -i '' 's#https://ui.ily2a.net/r/#http://localhost:3199/#g' "$work"/r/*.json
(cd "$work/r" && exec python3 -m http.server 3199 >/dev/null 2>&1) & server=$!
sleep 2

cp -R Playground.xcodeproj "$work/app/"
cat > "$work/app/Playground/App.swift" <<'SWIFT'
import SwiftUI

@main
struct StockApp: App {
    @State private var name = ""
    @State private var on = false
    @State private var open = false
    @State private var volume = 40.0
    @State private var role: String?
    @State private var tab = 1
    @State private var fields = false

    var body: some Scene {
        WindowGroup {
            VStack {
                Input("Name", text: $name)
                Toggle("On", isOn: $on).toggleStyle(.ily2a)
                Toggle("Checked", isOn: $on).toggleStyle(.ily2aCheckbox)
                Toggle("Switched", isOn: $on).toggleStyle(.ily2aSwitch)
                Ily2aSlider("Volume", value: $volume)
                Select("Role", selection: $role, options: ["Designer", "Engineer"])
                Tabs("Steps", selection: $tab) { Text("One").tag(1) } panel: { Text("\($0)") }
                Button("Toast") { toast("Saved", type: .success) }.buttonStyle(.ily2a)
                Button("Open") { open = true }.buttonStyle(.ily2a(.glass))
                // The app's own button keeps Apple's look.
                Button("Apple's") {}
            }
            .toaster()
            .heroText()
            .eventHorizonBackground()
            .sheet(isPresented: $fields) {
                VStack {
                    Textarea("Message", text: $name)
                    RadioGroup("Reply by", selection: $role) { Radio("Email", value: "email") }
                    OTPInput("Code", code: $name) { $0 == "123456" }
                    SearchBar("Search", text: $name)
                    Accordion { AccordionItem("Question") { Text("Answer") } }
                    ProgressView("Exporting", value: 0.4).progressViewStyle(.ily2a)
                }
            }
            .dialog("Title", isPresented: $open) { Text("Body") } footer: { Button("Done") { open = false } }
        }
    }
}
SWIFT

cd "$work/app/Playground"
for item in button input toggle dialog checkbox switch slider select tabs toast textarea radio-group otp-input search-bar accordion progress event-horizon-background; do
  npx --yes shadcn@latest add "http://localhost:3199/swift-$item.json" --yes </dev/null
done
find . -type f | sort
[ "$(find Ily2a -type f | wc -l)" -eq "$(ls "$here/Components" | wc -l)" ]

cd ..
xcodebuild build -quiet -project Playground.xcodeproj -target Playground -sdk iphonesimulator -configuration Debug \
  SWIFT_VERSION=5.0 SWIFT_DEFAULT_ACTOR_ISOLATION=MainActor SWIFT_APPROACHABLE_CONCURRENCY=YES
echo "Every item installs and builds."
