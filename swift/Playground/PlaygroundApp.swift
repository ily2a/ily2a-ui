import SwiftUI

// Shows the components to us; nobody installs it.
// Launch arguments: `-page button` opens one page, `-tint YES` tries another app's primary,
// `-light YES` is a phone in light mode, and `-stack YES` keeps every row stacked.
@main
struct PlaygroundApp: App {
    private let theme = UserDefaults.standard.bool(forKey: "tint")
        ? Ily2aTheme(primary: .orange, primaryForeground: .black)
        : Ily2aTheme()

    var body: some Scene {
        WindowGroup {
            Playground(page: Page(rawValue: UserDefaults.standard.string(forKey: "page") ?? ""))
                .toaster()
                .ily2aTheme(theme)
                .tint(theme.primary)
                .preferredColorScheme(UserDefaults.standard.bool(forKey: "light") ? .light : .dark)
        }
    }
}

enum Page: String, CaseIterable, Identifiable {
    case button, input, toggle, dialog
    case checkbox, `switch`, slider, select, tabs, toast
    case textarea, radio, otp, search, accordion, progress
    case avatar, badge, alert, skeleton, calendar, date, carousel
    case combobox, number, rating, steps, tags, zoom
    case conversation, message, prompt, attachment, shimmer, trace
    case copy, timeline, reveal, questionnaire, cropper
    case confirm, code, mention, sortable
    case tabbar, menu, hold, pull, time, item, empty, voice, compare, stack, meter, marker, color, activity
    case popover, upload, chart
    case approval, diff, sources

    var id: Self { self }
    var title: String {
        switch self {
        case .otp: "OTP input"
        case .radio: "Radio group"
        case .search: "Search bar"
        case .date: "Date field"
        case .number: "Number input"
        case .tags: "Tag input"
        case .zoom: "Image zoom"
        case .prompt: "Prompt input"
        case .copy: "Copy button"
        case .reveal: "Text reveal"
        case .cropper: "Image cropper"
        case .confirm: "Alert dialog"
        case .code: "Code block"
        case .mention: "Mention input"
        case .sortable: "Sortable list"
        case .tabbar: "Tab bar"
        case .menu: "Dropdown menu"
        case .hold: "Hold to confirm"
        case .pull: "Pull to refresh"
        case .time: "Time input"
        case .voice: "Voice input"
        case .stack: "Card stack"
        case .color: "Color picker"
        case .activity: "Activity grid"
        case .upload: "File upload"
        default: rawValue.capitalized
        }
    }
}

struct Playground: View {
    let page: Page?

    var body: some View {
        if let page {
            PageView(page: page)
        } else {
            NavigationStack {
                List(Page.allCases) { page in
                    NavigationLink(page.title, value: page)
                }
                .navigationTitle("ily2a/ui")
                .navigationDestination(for: Page.self) { PageView(page: $0) }
            }
        }
    }
}

struct PageView: View {
    @Environment(\.ily2aTheme) private var theme
    let page: Page

    var body: some View {
        switch page {
        case .button: sheet { ButtonPage() }
        case .input: sheet { InputPage() }
        case .toggle: sheet { TogglePage() }
        case .dialog: DialogPage()
        case .checkbox: sheet { CheckboxPage() }
        case .switch: sheet { SwitchPage() }
        case .slider: sheet { SliderPage() }
        case .select: sheet { SelectPage() }
        case .tabs: sheet { TabsPage() }
        case .toast: sheet { ToastPage() }
        case .textarea: sheet { TextareaPage() }
        case .radio: sheet { RadioPage() }
        case .otp: sheet { OTPPage() }
        case .search: sheet { SearchPage() }
        case .accordion: sheet { AccordionPage() }
        case .progress: sheet { ProgressPage() }
        case .conversation: ConversationPage().foregroundStyle(theme.foreground).background(theme.background)
        case .tabbar: TabBarPage().foregroundStyle(theme.foreground).background(theme.background)
        case .pull: PullPage().foregroundStyle(theme.foreground).background(theme.background)
        default: sheet { MorePage(page: page) }
        }
    }

    private func sheet(@ViewBuilder _ content: () -> some View) -> some View {
        ScrollView {
            content().padding(20).frame(maxWidth: .infinity, alignment: .leading)
                // Room to scroll on a page that fits: `-long YES`.
                .padding(.bottom, UserDefaults.standard.bool(forKey: "long") ? 900 : 0)
        }
        .scrollDismissesKeyboard(.interactively)
        .foregroundStyle(theme.foreground)
        .background(theme.background)
    }
}

/// Side by side, or stacked when there's no room.
struct Row<Content: View>: View {
    @ViewBuilder let content: Content

    var body: some View {
        // Apple's audit grows the text and looks for each element again, which it can't do across a change of layout.
        if UserDefaults.standard.bool(forKey: "stack") {
            VStack(alignment: .leading, spacing: 12) { content }
        } else {
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 12) { content }
                VStack(alignment: .leading, spacing: 12) { content }
            }
        }
    }
}

struct ButtonPage: View {
    @State private var loading = false

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            ForEach(Ily2aButtonStyle.Variant.allCases, id: \.self) { variant in
                Row { row(variant) }
            }
            Row {
                Button("Small") {}.buttonStyle(.ily2a(size: .sm))
                Button("Default") {}.buttonStyle(.ily2a)
                Button("Large") {}.buttonStyle(.ily2a(size: .lg))
            }
            Button("Send message") {
                loading = true
                Task {
                    try? await Task.sleep(for: .seconds(3))
                    loading = false
                }
            }
            .buttonStyle(.ily2a)
            .ily2aLoading(loading)
            TaskButton("Save changes") { try? await Task.sleep(for: .seconds(3)) }.buttonStyle(.ily2a(.glass))
        }
    }

    @ViewBuilder private func row(_ variant: Ily2aButtonStyle.Variant) -> some View {
        Button(String(describing: variant).capitalized) {}.buttonStyle(.ily2a(variant))
        Button("Disabled") {}.buttonStyle(.ily2a(variant)).disabled(true)
    }
}

struct InputPage: View {
    @State private var name = ""
    @State private var email = "ily@"
    @State private var city = ""
    @State private var password = "correct horse"

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Input("Name", text: $name, prompt: "Ada Lovelace", description: "As you'd like to be called.")
                .textContentType(.name)
            Input("Email", text: $email, error: email.contains(".") ? nil : "Enter a full email address.")
                .textContentType(.emailAddress)
                .keyboardType(.emailAddress)
                .textInputAutocapitalization(.never)
            Input("City", text: $city).disabled(true)
            PasswordInput("Password", text: $password, description: "Eight characters at least.")
                .textContentType(.password)
        }
    }
}

struct TogglePage: View {
    @State private var bold = true
    @State private var italic = false
    @State private var wraps = false
    @State private var small = true
    @State private var large = true
    @State private var alignment: String? = "left"
    @State private var off: Set = ["Saturday"]

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Row {
                Toggle(isOn: $bold) { Label("Bold", systemImage: "bold").labelStyle(.iconOnly) }
                Toggle(isOn: $italic) { Label("Italic", systemImage: "italic").labelStyle(.iconOnly) }
                Toggle("Wrap lines", isOn: $wraps)
            }
            .toggleStyle(.ily2a)
            Row {
                Toggle("Small", isOn: $small).toggleStyle(.ily2a(size: .sm))
                Toggle("Large", isOn: $large).toggleStyle(.ily2a(size: .lg))
                Toggle("Off", isOn: .constant(false)).toggleStyle(.ily2a).disabled(true)
            }
            ToggleGroup("Text alignment", selection: $alignment) {
                Text("Left").tag("left")
                Text("Center").tag("center")
                Text("Right").tag("right")
            }
            ToggleGroup("Days off", selection: $off) {
                ForEach(["Friday", "Saturday", "Sunday"], id: \.self) { Text($0).tag($0) }
            }
        }
    }
}

struct DialogPage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var open = false
    @State private var name = "Portfolio"

    var body: some View {
        VStack {
            Button("Rename project") { open = true }.buttonStyle(.ily2a(.surface))
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(theme.background)
        .dialog("Rename project", description: "Everyone on the team sees the new name.", isPresented: $open) {
            Input("Project name", text: $name)
        } footer: {
            Button("Cancel") { open = false }.buttonStyle(.ily2a(.surface))
            Button("Save") { open = false }.buttonStyle(.ily2a)
        }
    }
}

struct CheckboxPage: View {
    private struct Topic: Identifiable {
        let id: String
        var isOn: Bool
    }

    @State private var copy = true
    @State private var terms = false
    @State private var topics = [Topic(id: "Replies", isOn: true), Topic(id: "Releases", isOn: false), Topic(id: "Tips", isOn: false)]

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Toggle("Send me a copy", isOn: $copy)
            Toggle("I've read the terms", isOn: $terms)
                .ily2aError(terms ? nil : "Read the terms first.")
            Toggle("Remember this phone", isOn: .constant(true)).disabled(true)
            CheckboxGroup("Email me about") {
                Toggle("Everything", sources: $topics, isOn: \.isOn)
                Group {
                    Toggle("Replies", isOn: $topics[0].isOn)
                    Toggle(isOn: $topics[1].isOn) {
                        Text("Releases")
                        Text("Once a month at most.")
                    }
                    Toggle("Tips", isOn: $topics[2].isOn)
                }
                .padding(.leading, 32)
            }
        }
        .toggleStyle(.ily2aCheckbox)
    }
}

struct SwitchPage: View {
    @State private var quiet = true
    @State private var digest = false
    @State private var location = false

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Toggle(isOn: $quiet) {
                Text("Reduce the noise")
                Text("Only replies and mentions.")
            }
            Toggle("Weekly digest", isOn: $digest)
            Toggle("Share my location", isOn: $location)
                .ily2aError(location ? nil : "Turn this on to find people nearby.")
            Toggle("Sound", isOn: .constant(true)).disabled(true)
        }
        .toggleStyle(.ily2aSwitch)
    }
}

struct SliderPage: View {
    @State private var volume = 40.0
    @State private var price = 40.0...120.0
    @State private var speed = 1.0

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Ily2aSlider("Volume", value: $volume)
            Ily2aSlider("Price", range: $price, in: 0...200, step: 5, thumbLabels: ("Lowest price", "Highest price"), description: "Per night, with taxes.") {
                $0.formatted(.currency(code: "EUR").precision(.fractionLength(0)))
            }
            Ily2aSlider("Speed", value: $speed, in: 0.5...2, step: 0.25, error: speed > 1.5 ? "Too fast to follow." : nil) {
                "\($0.formatted())×"
            }
            Ily2aSlider("Brightness", value: .constant(70)).disabled(true)
        }
    }
}

struct SelectPage: View {
    @State private var role: String?
    @State private var plan: String? = "pro"
    @State private var days: Set<String> = ["Monday", "Friday"]
    @State private var city: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            HStack(alignment: .top, spacing: 16) {
                Select("Role", selection: $role, options: ["Designer", "Engineer", "Design engineer"], prompt: "Pick one", description: "What you do most days.")
                // `-beside YES`: the first one shares its row, so it isn't in the middle of the screen.
                if UserDefaults.standard.bool(forKey: "beside") { Text(verbatim: "Beside it").ily2aFont(16).frame(width: 140) }
            }
            Select("Plan", selection: $plan, groups: [
                SelectGroup("For you", options: [SelectOption("Free", value: "free"), SelectOption("Pro", value: "pro")]),
                SelectGroup("For a team", options: [SelectOption("Studio", value: "studio"), SelectOption("Enterprise", value: "enterprise", disabled: true)]),
            ])
            Select("Days", selection: $days, options: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"])
            Select("City", selection: $city, options: ["Lisbon", "Paris", "Tunis"], error: city == nil ? "Pick a city." : nil)
            Select("Country", selection: $city, options: ["Portugal"]).disabled(true)
        }
    }
}

struct TabsPage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var step = "design"
    @State private var month = "March"
    @State private var setting = "profile"

    var body: some View {
        VStack(alignment: .leading, spacing: 40) {
            Tabs("Process", selection: $step) {
                Text("Design").tag("design")
                Text("Build it").tag("build")
                Text("Ship").tag("ship")
            } panel: { step in
                Text(step == "design" ? "Draw it until it's obvious." : step == "build" ? "Then make it move like it should." : "Then let people break it.")
                    .ily2aFont(16)
                    .foregroundStyle(theme.mutedForeground)
            }
            // Wider than a phone, so it scrolls.
            Tabs("Month", selection: $month) {
                ForEach(["January", "February", "March", "April", "May", "June"], id: \.self) { Text($0).tag($0) }
            }
            Tabs("Settings", selection: $setting, axis: .vertical) {
                Text("Profile").tag("profile")
                Text("Notifications").tag("notifications")
                Text("Billing").tag("billing")
            } panel: { setting in
                Text(setting == "profile" ? "Your name and your picture." : setting == "billing" ? "Your plan and your card." : "What we tell you about.")
                    .ily2aFont(16)
                    .foregroundStyle(theme.mutedForeground)
            }
        }
    }
}

/// The tests slow down what passes by itself: a busy Mac can take longer than that to look.
let pace = max(1, UserDefaults.standard.double(forKey: "pace"))

struct ToastPage: View {
    private let stay = Duration.seconds(5 * pace)

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Button("Plain") { toast("Project deleted", duration: stay) }
            Button("Success") { toast("Changes saved", type: .success, duration: stay) }
            Button("Error") { toast("Couldn't save", description: "Check your connection, then try again.", type: .error, duration: stay) }
            Button("Warning") { toast("Almost out of space", type: .warning, duration: stay) }
            Button("Info") { toast("A new version is ready", type: .info, duration: stay) }
            Button("Undo") {
                toast("Message archived", duration: stay, action: ToastAction("Bring it back") { toast("Message restored", type: .success, duration: stay) })
            }
            Button("Until it's closed") {
                toast("Backups are off", description: "Turn them on in Settings.", type: .warning, duration: nil)
            }
            Button("Loading, then saved") {
                let id = toast("Saving your changes", type: .loading)
                Task {
                    try? await Task.sleep(for: .seconds(2 * pace))
                    toast("Changes saved", type: .success, duration: stay, id: id)
                }
            }
        }
        .buttonStyle(.ily2a(.surface))
    }
}

struct TextareaPage: View {
    @State private var message = ""
    @State private var bio = "I draw things, then I build them."
    @State private var reason = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Textarea("Your message", text: $message, prompt: "What are you working on?", description: "Return starts a new line. Scroll to put the keyboard away.")
            Textarea("Short bio", text: $bio, error: bio.count > 40 ? "Keep it under 40 characters." : nil)
            Textarea("Reason", text: $reason, lines: 2...4).disabled(true)
        }
    }
}

struct RadioPage: View {
    @State private var reply: String? = "email"
    @State private var size: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            RadioGroup("Reply by", selection: $reply) {
                Radio("Email", value: "email", description: "Within a day.")
                Radio("Phone", value: "phone", description: "On weekdays, from 9 to 5.")
                Radio("Pigeon", value: "pigeon").disabled(true)
            }
            RadioGroup("Size", selection: $size, error: size == nil ? "Pick a size." : nil) {
                Radio("Small", value: "small")
                Radio("Large", value: "large")
            }
        }
    }
}

struct OTPPage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var code = ""
    @State private var backup = ""
    @State private var welcome = false

    var body: some View {
        VStack(alignment: .leading, spacing: 32) {
            OTPInput("Login code", code: $code, description: "Here, 123456 is right and anything else is wrong.") { code in
                try await Task.sleep(for: .seconds(1))
                return code == "123456"
            } onVerified: {
                welcome = true
            }
            if welcome { Text("Welcome back.").ily2aFont(16).foregroundStyle(theme.foreground) }
            OTPInput("Backup code", code: $backup, length: 4, digitsOnly: false)
            OTPInput("Locked", code: .constant("12"), length: 4).disabled(true)
        }
    }
}

struct SearchPage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var query = ""
    @State private var small = "Glass"
    @State private var large = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            SearchBar("Search components", text: $query)
            Text(query.isEmpty ? "Type to search." : "Looking for \(query).").ily2aFont(14).foregroundStyle(theme.mutedForeground)
            SearchBar("Small search", text: $small, size: .sm)
            SearchBar("Large search", text: $large, prompt: "Search the docs", size: .lg)
            SearchBar("Search is off", text: .constant("")).disabled(true)
        }
    }
}

struct AccordionPage: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 32) {
            Accordion(open: "yours") {
                AccordionItem("Is the code mine?", id: "yours") { Text("Yes. It's copied into your app, and it's yours to change.") }
                AccordionItem("Will it match my app?") { Text("Yes. It follows your theme's colours and corners, and the reader's text size.") }
                AccordionItem("What about updates?") { Text("Add it again, and it asks before it writes over your changes.") }
            }
            Accordion(multiple: true) {
                AccordionItem("How long does it take?") { Text("Two weeks.") }
                AccordionItem("How much is it?") { Text("It depends.") }
                AccordionItem("Can I see it first?") { Text("Not yet.") }.disabled(true)
            }
        }
    }
}

struct ProgressPage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var done = 0.35

    var body: some View {
        VStack(alignment: .leading, spacing: 32) {
            ProgressView("Exporting video", value: done)
            Row {
                Button("Add 25%") { done = min(1, done + 0.25) }
                Button("Finish") { done = 1 }
                Button("Reset") { done = 0 }
            }
            .buttonStyle(.ily2a(.surface))
            HStack(spacing: 24) {
                Spinner(size: 32, label: "Loading")
                Spinner(size: 32, progress: done, done: done == 1, label: "Exporting")
            }
            .foregroundStyle(theme.primary)
            ProgressView("Looking for updates")
            ProgressView("Uploading photos", value: 0.6).ily2aError("The connection dropped. Try again.")
        }
        .progressViewStyle(.ily2a)
    }
}
