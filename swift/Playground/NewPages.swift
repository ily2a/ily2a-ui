import AVFoundation
import SwiftUI

// The fourteen that came on 2026-12-24.

enum Place: Hashable { case home, search, inbox, you }

let homeIcon = Glyph("M3 11.9896V14.5C3 17.7998 3 19.4497 4.02513 20.4749C5.05025 21.5 6.70017 21.5 10 21.5H14C17.2998 21.5 18.9497 21.5 19.9749 20.4749C21 19.4497 21 17.7998 21 14.5V11.9896C21 10.3083 21 9.46773 20.6441 8.74005C20.2882 8.01237 19.6247 7.49628 18.2976 6.46411L16.2976 4.90855C14.2331 3.30285 13.2009 2.5 12 2.5C10.7991 2.5 9.76689 3.30285 7.70242 4.90855L5.70241 6.46411C4.37533 7.49628 3.71179 8.01237 3.3559 8.74005C3 9.46773 3 10.3083 3 11.9896Z")
let searchIcon = Glyph("M17 17L21 21", "M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z")
let youIcon = Glyph("M20 21.0001C19.713 17.269 16.7289 14.3151 12.995 14.0662L12 13.9999C11.6446 14.0096 11.3134 14.0225 11.0008 14.0378C7.3 14.2192 4.28417 17.3057 4 21.0001", "M16 6.99988C16 9.20902 14.2091 10.9999 12 10.9999C9.79086 10.9999 8 9.20902 8 6.99988C8 4.79074 9.79086 2.99988 12 2.99988C14.2091 2.99988 16 4.79074 16 6.99988Z")
let archiveIcon = Glyph("M3.3902 21H14.7548C16.8059 21 17.8314 21 18.6101 20.449C19.3889 19.898 19.7302 18.931 20.4128 16.9969L21.8783 12.8448L21.8934 12.8015C21.9615 12.6013 21.9974 12.3916 21.9998 12.1802L21.9999 12.1344C21.9999 12.0096 21.9999 11.9472 21.9972 11.8945C21.9432 10.8729 21.127 10.0567 20.1054 10.0028C20.0527 10 19.9903 10 19.8655 10H11.7893C9.49251 10 8.3441 10 7.52307 10.6554C6.70204 11.3107 6.44753 12.4306 5.93851 14.6703L4.74588 19.9179C4.60203 20.5508 4.03931 21 3.3902 21ZM3.3902 21C2.62238 21 1.99994 20.3776 1.99994 19.6097V7C1.99994 5.11438 1.99994 4.17157 2.58573 3.58579C3.17151 3 4.11432 3 5.99994 3H6.51897C6.97961 3 7.20993 3 7.4115 3.09441C7.61307 3.18882 7.76052 3.36576 8.05541 3.71963L9.35603 5.28037C9.65092 5.63424 9.79837 5.81118 9.99994 5.90559C10.2015 6 10.4318 6 10.8925 6H11.1962", "M10.4999 10L11.7199 4.30666C11.8833 3.5445 12.5568 3 13.3363 3C13.4451 3 13.5537 3.01075 13.6604 3.0321L19.7211 4.24423C20.4647 4.39295 20.9999 5.04585 20.9999 5.80416C20.9999 5.93423 20.984 6.06381 20.9524 6.18999L19.9999 10")
let deleteIcon = Glyph("M18.8516 16.3743L19.5 6H4.5L5.14839 16.3743C5.315 19.0401 5.39831 20.373 6.26426 21.1865C7.13021 22 8.46571 22 11.1367 22H12.8633C15.5343 22 16.8698 22 17.7357 21.1865C18.6017 20.373 18.685 19.0401 18.8516 16.3743Z", "M16 6H21M16 6L15.3778 4.34082C15.0007 3.33524 14.8122 2.83245 14.4402 2.50292C14.3213 2.39765 14.1904 2.3069 14.0501 2.2326C13.6109 2 13.074 2 12 2C10.926 2 10.3891 2 9.9499 2.2326C9.8096 2.3069 9.67865 2.39765 9.55982 2.50292C9.18783 2.83245 8.99928 3.33524 8.62219 4.34082L8 6M16 6H8M3 6H8", "M9.5 11V17M14.5 11V17")
let pinIcon = Glyph("M3 21L8 16", "M13.2585 18.8714C9.51516 18.0215 5.97844 14.4848 5.12853 10.7415C4.99399 10.1489 4.92672 9.85266 5.12161 9.37197C5.3165 8.89129 5.55457 8.74255 6.03071 8.44509C7.10705 7.77265 8.27254 7.55888 9.48209 7.66586C11.1793 7.81598 12.0279 7.89104 12.4512 7.67048C12.8746 7.44991 13.1622 6.93417 13.7376 5.90269L14.4664 4.59604C14.9465 3.73528 15.1866 3.3049 15.7513 3.10202C16.316 2.89913 16.6558 3.02199 17.3355 3.26771C18.9249 3.84236 20.1576 5.07505 20.7323 6.66449C20.978 7.34417 21.1009 7.68401 20.898 8.2487C20.6951 8.8134 20.2647 9.05346 19.4039 9.53358L18.0672 10.2792C17.0376 10.8534 16.5229 11.1406 16.3024 11.568C16.0819 11.9955 16.162 12.8256 16.3221 14.4859C16.4399 15.7068 16.2369 16.88 15.5555 17.9697C15.2577 18.4458 15.1088 18.6839 14.6283 18.8786C14.1477 19.0733 13.8513 19.006 13.2585 18.8714Z")

struct TabBarPage: View {
    @State private var place = Place.home
    @State private var query = ""
    @State private var again = 0

    var body: some View {
        FloatingTabBar("Main", selection: $place, items: [
            TabBarItem("Home", icon: homeIcon, value: .home),
            TabBarItem("Search", icon: searchIcon, value: .search),
            TabBarItem("Inbox", icon: .inbox, value: .inbox, badge: 3),
            TabBarItem("You", icon: youIcon, value: .you),
        ]) { place in
            switch place {
            case .home:
                ScrollView {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Pressed again: \(again)").ily2aFont(14).padding(12)
                        ForEach(1..<21) { ItemRow("Note \($0)", description: "Written on a train.") }
                    }
                    .padding(.horizontal, 20)
                }
            case .search:
                SearchBar("Search notes", text: $query).padding(20).frame(maxHeight: .infinity, alignment: .top)
            case .inbox:
                NavigationStack {
                    List(1..<21) { Text("Letter \($0)") }.navigationTitle("Inbox").aboveTabBar()
                }
            case .you:
                EmptyState("Nothing here yet", icon: youIcon) { Text("Your page fills up as you write.") }
            }
        } onReselect: { _ in
            again += 1
        }
    }
}

struct MenuPage: View {
    private enum Sort { case name, date }

    @State private var hidden = false
    @State private var sort = Sort.name
    @State private var last = "Nothing yet"
    @State private var asking = false

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            HStack {
                Text(verbatim: "Last: \(last)").ily2aFont(16)
                Spacer()
                DropdownMenu("File options") {
                    DropdownItem("Rename", icon: pinIcon) { last = "Rename" }
                    DropdownSubmenu("Move to", icon: archiveIcon) {
                        DropdownItem("Archive") { last = "Archive" }
                        DropdownItem("Drafts") { last = "Drafts" }
                    }
                    DropdownDivider()
                    DropdownLabel("Sort by")
                    DropdownChoice("Name", value: .name, selection: $sort)
                    DropdownChoice("Date", value: .date, selection: $sort)
                    DropdownDivider()
                    DropdownToggle("Show hidden files", isOn: $hidden)
                    DropdownItem("Delete", icon: deleteIcon, role: .destructive) { asking = true }
                } trigger: {
                    Glyph.more.icon(20)
                }
                .buttonStyle(.ily2a(.glass, size: .icon))
            }
            ItemRow("Hold this row", description: "It opens its own menu.", variant: .glass)
                .dropdownMenu("Row options") {
                    DropdownItem("Pin", icon: pinIcon) { last = "Pin" }
                    DropdownItem("Share", icon: archiveIcon) { last = "Share" }.disabled(true)
                }
        }
        .alertDialog("Delete the file?", isPresented: $asking, confirm: "Delete") { last = "Delete" }
    }
}

struct HoldPage: View {
    @State private var times = 0

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Text("Done \(times) times").ily2aFont(16)
            HoldButton("Hold to delete") { times += 1 }
            HoldButton("Hold to pay", hint: "A little longer", tone: .primary, seconds: 0.8) { times += 1 }
            HoldButton("Not now") {}.disabled(true)
        }
    }
}

struct PullPage: View {
    @State private var loads = 1

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 4) {
                Text("Loaded \(loads) times").ily2aFont(16).padding(12)
                ForEach(1..<21) { ItemRow("Letter \($0)", description: "From a while ago.") }
            }
            .padding(.horizontal, 20)
        }
        .pullToRefresh {
            try? await Task.sleep(for: .seconds(1.5 * (UserDefaults.standard.object(forKey: "pace") == nil ? 1 : UserDefaults.standard.double(forKey: "pace"))))
            loads += 1
        }
    }
}

struct TimePage: View {
    @State private var starts: ClockTime?
    @State private var ends: ClockTime? = ClockTime(17, 30)

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            TimeField("Starts at", selection: $starts, step: 15, presets: [("Morning", ClockTime(9)), ("Noon", ClockTime(12))], prompt: "Pick a time")
            TimeField("Ends at", selection: $ends, in: ClockTime(8)...ClockTime(20), description: "Between eight and eight.")
            TimeField("Reminder", selection: .constant(nil), error: "Pick a time first.")
            TimeField("Closed", selection: .constant(ClockTime(23))).disabled(true)
        }
    }
}

struct ItemPage: View {
    private struct Letter: Identifiable {
        let id: String
        let text: String
    }

    @State private var letters = [
        Letter(id: "Ada Lovelace", text: "The notes are ready."),
        Letter(id: "Grace Hopper", text: "Found the bug. It had wings."),
        Letter(id: "Alan Turing", text: "Can we talk about the machine?"),
    ]
    @State private var last = "Nothing yet"

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Text(verbatim: "Last: \(last)").ily2aFont(16)
            ItemGroup("Inbox") {
                ForEach(letters) { letter in
                    ItemRow(LocalizedStringKey(letter.id), description: LocalizedStringKey(letter.text)) { Avatar(letter.id) }
                        .onPress { last = "Opened \(letter.id)" }
                        .swipeable(
                            leading: [ItemAction("Pin", icon: pinIcon, tone: .primary) { last = "Pinned \(letter.id)" }],
                            trailing: [
                                ItemAction("Delete", icon: deleteIcon, tone: .destructive) {
                                    last = "Deleted \(letter.id)"
                                    withAnimation(Ily2aMotion.ease) { letters.removeAll { $0.id == letter.id } }
                                },
                                ItemAction("Archive", icon: archiveIcon) { last = "Archived \(letter.id)" },
                            ]
                        )
                }
            }
            ItemRow("Storage", description: "4 GB left", variant: .outline) { archiveIcon.icon(20) } end: { Badge("Nearly full") }
            ItemRow("Plan", variant: .glass)
        }
    }
}

struct EmptyPage: View {
    @State private var written = false

    var body: some View {
        EmptyState(written ? "One on its way" : "No messages yet", icon: .inbox) {
            Text("When someone writes to you, it lands here.")
        } action: {
            Button("Write one") { written = true }.buttonStyle(.ily2a)
        }
    }
}

/// Nobody speaks to a simulator: a voice that says the same thing each time.
nonisolated let scriptedVoice = VoiceSource {
    AsyncThrowingStream { out in
        let task = Task {
            var said = ""
            for word in "Remind me to call the studio about the second verse".split(separator: " ") {
                for _ in 0..<5 {
                    out.yield(.level(Double.random(in: 0.25...1)))
                    try? await Task.sleep(for: .milliseconds(60))
                    if Task.isCancelled { return }
                }
                said += (said.isEmpty ? "" : " ") + word
                out.yield(.words(said))
            }
        }
        out.onTermination = { _ in task.cancel() }
    }
}

struct VoicePage: View {
    @State private var note = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Text(verbatim: note.isEmpty ? "No note yet" : note).ily2aFont(16)
            // What iOS sends when a call comes in: `-call YES`.
            if UserDefaults.standard.bool(forKey: "call") {
                Button("Call me") {
                    NotificationCenter.default.post(
                        name: AVAudioSession.interruptionNotification, object: nil,
                        userInfo: [AVAudioSessionInterruptionTypeKey: AVAudioSession.InterruptionType.began.rawValue]
                    )
                }
                .buttonStyle(.ily2a(.surface))
            }
            VoiceInput(text: $note, source: UserDefaults.standard.bool(forKey: "ear") ? .speech() : scriptedVoice)
            VoiceInput(text: $note, prompt: "This one can't hear", source: VoiceSource { AsyncThrowingStream { $0.finish(throwing: VoiceProblem.notAllowed) } })
        }
    }
}

struct ComparePage: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Compare("A sun over hills, in grey and in colour") {
                Image(uiImage: photo).resizable().scaledToFit().saturation(0).contrast(0.8)
            } after: {
                Image(uiImage: photo).resizable().scaledToFit()
            }
            Compare("Two drafts", start: 0.3, names: ("Draft", "Final")) {
                Text("First words").ily2aFont(20).frame(maxWidth: .infinity, minHeight: 120).background(.gray)
            } after: {
                Text("Last words").ily2aFont(20, weight: .bold).frame(maxWidth: .infinity, minHeight: 120).background(.indigo)
            }
        }
    }
}

struct Quote: Identifiable {
    let id: String
    let words: String
}

let quotes = [
    Quote(id: "Ada", words: "It takes my colours and leaves the rest alone."),
    Quote(id: "Grace", words: "I read the source in one sitting."),
    Quote(id: "Alan", words: "It answers before I ask."),
    Quote(id: "Hedy", words: "The small things move the way they should."),
    Quote(id: "Katherine", words: "I checked the numbers. They add up."),
]

struct QuoteCard: View {
    @Environment(\.ily2aTheme) private var theme
    let quote: Quote

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text(verbatim: quote.words).ily2aFont(20, weight: .medium).frame(maxWidth: .infinity, alignment: .leading)
            Spacer(minLength: 0)
            Text(verbatim: quote.id).ily2aFont(14).foregroundStyle(theme.mutedForeground)
        }
        .padding(24)
        .frame(minHeight: 180)
        // No taller than that, whatever room there is.
        .fixedSize(horizontal: false, vertical: true)
        .background(theme.card, in: RoundedRectangle(cornerRadius: theme.radius * 1.5))
        .overlay { RoundedRectangle(cornerRadius: theme.radius * 1.5).strokeBorder(theme.border) }
    }
}

struct StackPage: View {
    @State private var kept: [String] = []

    var body: some View {
        VStack(alignment: .leading, spacing: 32) {
            CardStack("What people say", items: quotes) { QuoteCard(quote: $0) }
            Text(verbatim: "Kept: \(kept.joined(separator: ", "))").ily2aFont(16)
            CardStack("Songs", items: Array(quotes.prefix(2)), loops: false, names: ("Skip", "Keep")) { QuoteCard(quote: $0) } onSwipe: { quote, side in
                if side == .right { kept.append(quote.id) }
            }
        }
    }
}

struct MeterPage: View {
    @State private var used = 0.62

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Meter("Storage", value: used, high: 0.9)
            Meter("Messages this month", value: 820, in: 0...1000) { "\(Int($0)) of 1,000" }
            Row {
                Button("Add a film") { used = min(1, used + 0.15) }
                Button("Empty the bin") { used = 0.2 }
            }
            .buttonStyle(.ily2a(.glass))
        }
    }
}

struct MarkerPage: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            ChatMarker("Today")
            Message("Does it follow my theme?", from: .user)
            Message("Yes. It reads your colours.", from: .assistant)
            ChatMarker("Ada joined, and can read everything that was said before this")
        }
    }
}

struct ColorPage: View {
    @State private var brand = Color(red: 0.698, green: 0.678, blue: 0.780)
    @State private var ink = Color(red: 0.18, green: 0.16, blue: 0.22)

    private let presets = [
        ColorPreset("Amethyst", Color(red: 0.698, green: 0.678, blue: 0.780)), ColorPreset("Rose", Color(red: 1, green: 0.133, blue: 0.267)),
        ColorPreset("Moss", Color(red: 77 / 255, green: 128 / 255, blue: 77 / 255)), ColorPreset("Sky", Color(red: 0.4, green: 0.7, blue: 0.9)),
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 32) {
            Ily2aColorPicker("Brand color", selection: $brand, opacity: true, presets: presets)
            ColorField("Ink", selection: $ink, presets: presets, description: "For the words.")
        }
    }
}

struct ActivityPage: View {
    @Environment(\.ily2aTheme) private var theme

    /// The same twenty weeks each time, up to Wednesday, June 17, 2026.
    private static let days: [ActivityDay] = {
        let calendar = Calendar.current
        let end = calendar.date(from: DateComponents(year: 2026, month: 6, day: 17)) ?? .distantPast
        return (0..<140).compactMap { back in
            calendar.date(byAdding: .day, value: -back, to: end).map { ActivityDay($0, count: back == 0 ? 7 : (back * back * 7 + back * 3) % 11 % 8) }
        }
    }()

    var body: some View {
        ActivityGrid("Contributions", days: Self.days) { $0 == 1 ? "1 contribution" : "\($0) contributions" }
            .padding(20)
            .background(theme.card, in: RoundedRectangle(cornerRadius: theme.radius * 1.5))
    }
}
