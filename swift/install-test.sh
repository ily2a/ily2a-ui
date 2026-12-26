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
# The playground's tests read one of our files themselves. This app has none there.
sed -i '' 's/exceptions = ([^)]*); //' "$work/app/Playground.xcodeproj/project.pbxproj"
cat > "$work/app/Playground/App.swift" <<'SWIFT'
import SwiftUI
import UniformTypeIdentifiers

struct Song: Identifiable { let id: String }

@main
struct StockApp: App {
    @State private var name = ""
    @State private var on = false
    @State private var open = false
    @State private var volume = 40.0
    @State private var role: String?
    @State private var tab = 1
    @State private var fields = false
    @State private var more = false
    @State private var number: Double? = 1
    @State private var stars = 3
    @State private var day: Date?
    @State private var tags = ["One"]
    @State private var crop = ImageCrop()
    @State private var order = [Song(id: "One"), Song(id: "Two")]
    @State private var time: ClockTime?
    @State private var paint = Color.purple
    @State private var pages = false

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
            .sheet(isPresented: $more) {
                ScrollView {
                    Avatar("Ada Lovelace")
                    Badge("New", dot: .live)
                    Ily2aAlert("Saved", kind: .success)
                    SkeletonText()
                    Ily2aCalendar(selection: $day)
                    DateField("Day", selection: $day)
                    Carousel("Slides") { Text("One"); Text("Two") }
                    Combobox("City", selection: $role, options: ["Paris", "Tunis"])
                    NumberInput("Guests", value: $number)
                    Rating("Stay", value: $stars)
                    Steps { Step("One", status: .complete) }
                }
            }
            .sheet(isPresented: $on) {
                ScrollView {
                    TagInput("Tags", tags: $tags)
                    PasswordInput("Password", text: $name)
                    ImageZoom(UIImage(), label: "Nothing")
                    TaskButton("Save") { try? await Task.sleep(for: .seconds(1)) }.buttonStyle(.ily2a)
                    Combobox("Country", selection: $role, groups: [ComboboxGroup("Africa", options: ["Tunisia", ComboboxOption("Egypt", value: "eg", disabled: true)])])
                    MentionInput("Channel", text: .constant(AttributedString()), triggers: [MentionTrigger("#") { [MentionOption($0)] }]) { Avatar($0.label, size: .sm) }
                    Attachment("File.pdf", size: 1200)
                    Text("Writing…").shimmer()
                    Trace("Looked it up") { TraceStep("Read the docs") }
                    CopyButton(text: "Copied")
                    CodeBlock("let a = 1", title: "a.swift")
                    SortableList("Order", items: $order) { Text($0.id) }
                    MentionInput("Comment", text: .constant(AttributedString()), triggers: [MentionTrigger("@", options: [MentionOption("Ada")])])
                    EventTimeline("Activity") { TimelineEvent("Launch") }
                    TextReveal("Hello")
                    Questionnaire([Question(id: "a", title: "Which?", options: ["This", "That"])]) { _ in }
                    ImageCropper("Photo", image: UIImage(), crop: $crop)
                }
            }
            .sheet(isPresented: $on) {
                VStack {
                    Conversation { Message("Hello", from: .user) }
                    PromptInput { _, _ in }
                    PromptInput(accept: [.image], onUpload: { _, report in report(1) }) { Text("Tool") } onSend: { _, _ in }
                }
            }
            .sheet(isPresented: $pages) {
                FloatingTabBar("Main", selection: $tab, items: [TabBarItem("One", icon: .plus, value: 1), TabBarItem("Two", icon: .inbox, value: 2, badge: 1)]) { page in
                    ScrollView {
                        TimeField("Time", selection: $time)
                        ColorField("Paint", selection: $paint)
                        Ily2aColorPicker("Paint", selection: $paint, presets: [ColorPreset("Purple", .purple)])
                        DropdownMenu("More") { DropdownItem("One") {} } trigger: { Glyph.more.icon(20) }
                        HoldButton("Hold") {}
                        ItemGroup("Songs") { ItemRow("One").onPress {}.swipeable(trailing: [ItemAction("Add", icon: .plus) {}]).dropdownMenu { DropdownItem("Two") {} } }
                        EmptyState("Nothing")
                        VoiceInput(text: $name)
                        Compare("Two") { Text("One") } after: { Text("Two") }
                        CardStack("Songs", items: order) { Text($0.id) }
                        Meter("Storage", value: 0.4)
                        ChatMarker("Today")
                        ActivityGrid("Days", days: [ActivityDay(.now, count: 2)])
                        Popover("Invite") { PopoverClose("Done") } trigger: { Text("Open") }
                        FileUpload("Files", onUpload: { _, report in report(1) })
                        Ily2aChart("Visits", labels: ["Mon"], series: [ChartSeries("Web", values: [1])])
                        Approval("Sure?") { Diff(before: "a", after: "b") } onAnswer: { _ in }
                        Message("Yes [1].", from: .assistant, words: { CitedText($0, sources: [Source("Page", url: "https://example.com")]) })
                        SourceList([Source("Page", url: "https://example.com")])
                        Text("\(page)")
                    }
                    .pullToRefresh {}
                }
            }
            .alertDialog("Sure?", isPresented: .constant(false), confirm: "Yes") {}
            .dialog("Title", isPresented: $open) { Text("Body") } footer: { Button("Done") { open = false } }
        }
    }
}
SWIFT

cd "$work/app/Playground"
for item in button input toggle dialog checkbox switch slider select tabs toast textarea radio-group otp-input search-bar accordion progress avatar badge alert skeleton calendar date-field carousel combobox number-input rating steps tag-input image-zoom conversation message prompt-input attachment shimmer trace copy-button timeline text-reveal questionnaire image-cropper alert-dialog code-block mention-input sortable-list tab-bar dropdown-menu hold-button pull-to-refresh time-field item empty voice-input compare card-stack meter marker color-field activity-grid popover file-upload chart approval diff sources; do
  npx --yes shadcn@latest add "http://localhost:3199/swift-$item.json" --yes </dev/null
done
find . -type f | sort
[ "$(find Ily2a -type f | wc -l)" -eq "$(ls "$here/Components" | wc -l)" ]

cd ..
xcodebuild build -quiet -project Playground.xcodeproj -target Playground -sdk iphonesimulator -configuration Debug \
  SWIFT_VERSION=5.0 SWIFT_DEFAULT_ACTOR_ISOLATION=MainActor SWIFT_APPROACHABLE_CONCURRENCY=YES SWIFT_UPCOMING_FEATURE_MEMBER_IMPORT_VISIBILITY=YES
echo "Every item installs and builds."
