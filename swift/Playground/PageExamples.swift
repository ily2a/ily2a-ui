import SwiftUI
import UniformTypeIdentifiers

// Every example on the docs' SwiftUI pages, only to see that they build. Written by a script.

private struct InputClip: View {
    @State private var name = ""
    @State private var email = ""
    @State private var password = ""

    var body: some View {
        VStack {
            Input("Name", text: $name, prompt: "Ada Lovelace")
            Input("Email", text: $email, error: email.contains(".") ? nil : "Enter a full email address.")
                .keyboardType(.emailAddress)
                .textInputAutocapitalization(.never)
            PasswordInput("Password", text: $password)
        }
    }
}

private struct InputUsage: View {
    @State private var email = ""

    var body: some View {
        VStack {
            Input("Email", text: $email)
                .keyboardType(.emailAddress)
                .textContentType(.emailAddress)
                .textInputAutocapitalization(.never)
        }
    }
}

private struct InputExample1: View {
    @State private var password = ""

    var body: some View {
        VStack {
            PasswordInput("Password", text: $password, description: "Eight characters or more.")
                .textContentType(.newPassword)
        }
    }
}

private struct InputExample2: View {
    @State private var email = "hi@ily2a.net"
    @State private var error: String? = "That email is already in use."

    var body: some View {
        VStack {
            Input("Email", text: $email, error: error)
                .onChange(of: email) { error = nil }
        }
    }
}

private struct InputExample3: View {
    @State private var email = "hi@ily2a.net"

    var body: some View {
        VStack {
            Input("Email", text: $email)
                .disabled(true)
        }
    }
}

private struct TextareaClip: View {
    @State private var message = ""

    var body: some View {
        VStack {
            Textarea("Your message", text: $message, prompt: "What are you working on?")
        }
    }
}

private struct TextareaUsage: View {
    @State private var message = ""

    var body: some View {
        VStack {
            Textarea("Your message", text: $message)
        }
    }
}

private struct TextareaExample1: View {
    @State private var note = ""

    var body: some View {
        VStack {
            Textarea("Note", text: $note, lines: 2...6)
        }
    }
}

private struct TextareaExample2: View {
    @State private var reason = "Because."

    var body: some View {
        VStack {
            Textarea(
                "Why do you want in?", text: $reason,
                description: "Two or three lines is plenty.",
                error: reason.count < 20 ? "Tell us a bit more." : nil
            )
        }
    }
}

private struct TextareaExample3: View {
    @State private var message = ""

    var body: some View {
        VStack {
            ScrollView {
                Textarea("Your message", text: $message)
                    .padding()
            }
            .scrollDismissesKeyboard(.interactively)
        }
    }
}

private struct CheckboxClip: View {
    struct Topic: Identifiable {
        let id: String
        var isOn = false
    }
    @State private var topics = [Topic(id: "Replies", isOn: true), Topic(id: "Releases"), Topic(id: "Tips")]

    var body: some View {
        VStack {
            CheckboxGroup("Email me about") {
                Toggle("Everything", sources: $topics, isOn: \.isOn)
                ForEach($topics) { $topic in
                    Toggle(topic.id, isOn: $topic.isOn)
                        .padding(.leading, 32)
                }
            }
        }
    }
}

private struct CheckboxUsage: View {
    struct Topic: Identifiable {
        let id: String
        var isOn = false
    }
    @State private var copy = true

    var body: some View {
        VStack {
            Toggle("Send me a copy", isOn: $copy)
                .toggleStyle(.ily2aCheckbox)
        }
    }
}

private struct CheckboxExample1: View {
    struct Topic: Identifiable {
        let id: String
        var isOn = false
    }
    @State private var releases = false

    var body: some View {
        VStack {
            Toggle(isOn: $releases) {
                Text("Releases")
                Text("Once a month at most.")
            }
            .toggleStyle(.ily2aCheckbox)
        }
    }
}

private struct CheckboxExample2: View {
    struct Topic: Identifiable {
        let id: String
        var isOn = false
    }
    @State private var topics = [Topic(id: "Replies"), Topic(id: "Releases"), Topic(id: "Tips")]

    var body: some View {
        VStack {
            CheckboxGroup("Email me about") {
                Toggle("Everything", sources: $topics, isOn: \.isOn)
                ForEach($topics) { $topic in
                    Toggle(topic.id, isOn: $topic.isOn)
                        .padding(.leading, 32)
                }
            }
        }
    }
}

private struct CheckboxExample3: View {
    struct Topic: Identifiable {
        let id: String
        var isOn = false
    }
    @State private var agreed = false
    @State private var beta = false

    var body: some View {
        VStack {
            VStack(alignment: .leading) {
                Toggle("I've read the terms", isOn: $agreed)
                    .ily2aError(agreed ? nil : "Tick this one to go on.")
                Toggle("Beta features", isOn: $beta)
                    .disabled(true)
            }
            .toggleStyle(.ily2aCheckbox)
        }
    }
}

private struct SwitchClip: View {
    @State private var quiet = true
    @State private var digest = false

    var body: some View {
        VStack {
            VStack(spacing: 12) {
                Toggle(isOn: $quiet) {
                    Text("Reduce the noise")
                    Text("Only replies and mentions.")
                }
                Toggle("Weekly digest", isOn: $digest)
            }
            .toggleStyle(.ily2aSwitch)
        }
    }
}

private struct SwitchUsage: View {
    @State private var digest = false

    var body: some View {
        VStack {
            Toggle("Weekly digest", isOn: $digest)
                .toggleStyle(.ily2aSwitch)
        }
    }
}

private struct SwitchExample1: View {
    @State private var sound = true

    var body: some View {
        VStack {
            Toggle("Sound", isOn: $sound)
                .labelsHidden()
                .toggleStyle(.ily2aSwitch)
        }
    }
}

private struct SwitchExample2: View {
    @State private var backup = false
    @State private var location = true

    var body: some View {
        VStack {
            VStack {
                Toggle("Back up", isOn: $backup)
                    .ily2aError("There's no room left.")
                Toggle("Location", isOn: $location)
                    .disabled(true)
            }
            .toggleStyle(.ily2aSwitch)
        }
    }
}

private struct ToggleClip: View {
    @State private var bold = true
    @State private var wraps = false
    @State private var alignment: String? = "left"

    var body: some View {
        VStack {
            HStack(spacing: 12) {
                Toggle(isOn: $bold) {
                    Label("Bold", systemImage: "bold").labelStyle(.iconOnly)
                }
                Toggle("Wrap lines", isOn: $wraps)
            }
            .toggleStyle(.ily2a)

            ToggleGroup("Text alignment", selection: $alignment) {
                Text("Left").tag("left")
                Text("Center").tag("center")
                Text("Right").tag("right")
            }
        }
    }
}

private struct ToggleUsage: View {
    @State private var pinned = false

    var body: some View {
        VStack {
            Toggle("Pin", isOn: $pinned)
                .toggleStyle(.ily2a)
        }
    }
}

private struct ToggleExample1: View {
    @State private var view: String? = "grid"

    var body: some View {
        VStack {
            ToggleGroup("View", selection: $view) {
                Text("Grid").tag("grid")
                Text("List").tag("list")
            }
        }
    }
}

private struct ToggleExample2: View {
    @State private var days: Set = ["Mon", "Tue", "Thu"]

    var body: some View {
        VStack {
            ToggleGroup("Days I work", selection: $days) {
                ForEach(["Mon", "Tue", "Wed", "Thu", "Fri"], id: \.self) { day in
                    Text(day).tag(day)
                }
            }
        }
    }
}

private struct ToggleExample3: View {
    @State private var pinned = false

    var body: some View {
        VStack {
            HStack {
                Toggle("Pin", isOn: $pinned).toggleStyle(.ily2a(size: .sm))
                Toggle("Pin", isOn: $pinned).toggleStyle(.ily2a)
                Toggle("Pin", isOn: $pinned).toggleStyle(.ily2a(size: .lg))
            }
        }
    }
}

private struct RadioGroupClip: View {
    @State private var reply: String? = "email"

    var body: some View {
        VStack {
            RadioGroup("Reply by", selection: $reply) {
                Radio("Email", value: "email", description: "Within a day.")
                Radio("Phone", value: "phone", description: "On weekdays, from 9 to 5.")
                Radio("Text", value: "text", description: "At any hour.")
            }
        }
    }
}

private struct RadioGroupUsage: View {
    @State private var reply: String? = "email"

    var body: some View {
        VStack {
            RadioGroup("Reply by", selection: $reply) {
                Radio("Email", value: "email")
                Radio("A call", value: "call")
            }
        }
    }
}

private struct RadioGroupExample1: View {
    enum Sharing {
        case anyone, link, me
    }
    @State private var sharing: Sharing? = .link

    var body: some View {
        VStack {
            RadioGroup("Who can see it", selection: $sharing) {
                Radio("Anyone", value: Sharing.anyone, description: "It shows up in search.")
                Radio("Anyone with the link", value: Sharing.link)
                Radio("Just me", value: Sharing.me)
            }
        }
    }
}

private struct RadioGroupExample2: View {
    @State private var reply: String?

    var body: some View {
        VStack {
            RadioGroup("Reply by", selection: $reply, error: reply == nil ? "Pick one to go on." : nil) {
                Radio("Email", value: "email")
                Radio("A call", value: "call")
            }
        }
    }
}

private struct DialogClip: View {
    let terms = "Be kind."
    @State private var isOpen = false
    @State private var name = "Portfolio"

    var body: some View {
        VStack {
            Button("Rename project") { isOpen = true }
                .buttonStyle(.ily2a(.surface))
                .dialog("Rename project", description: "Everyone on the team sees the new name.", isPresented: $isOpen) {
                    Input("Project name", text: $name)
                } footer: {
                    Button("Cancel") { isOpen = false }.buttonStyle(.ily2a(.surface))
                    Button("Save") { isOpen = false }.buttonStyle(.ily2a)
                }
        }
    }
}

private struct DialogUsage: View {
    let terms = "Be kind."
    @State private var isOpen = false

    var body: some View {
        VStack {
            Button("What's new") { isOpen = true }
                .dialog("What's new", isPresented: $isOpen) {
                    Text("Dark icons, and a faster search.")
                } footer: {
                    Button("Got it") { isOpen = false }
                }
        }
    }
}

private struct DialogExample1: View {
    let terms = "Be kind."
    @State private var isOpen = false

    var body: some View {
        VStack {
            Button("Read the terms") { isOpen = true }
                .dialog("Terms", isPresented: $isOpen) {
                    Text(terms)
                } footer: {
                    Button("Agree") { isOpen = false }.buttonStyle(.ily2a)
                }
        }
    }
}

private struct SliderClip: View {
    @State private var volume = 40.0
    @State private var price = 40.0...120.0

    var body: some View {
        VStack {
            Ily2aSlider("Volume", value: $volume)
            Ily2aSlider("Price", range: $price, in: 0...200, step: 5, thumbLabels: ("Lowest price", "Highest price")) {
                $0.formatted(.currency(code: "EUR").precision(.fractionLength(0)))
            }
        }
    }
}

private struct SliderUsage: View {
    @State private var volume = 40.0

    var body: some View {
        VStack {
            Ily2aSlider("Volume", value: $volume)
        }
    }
}

private struct SliderExample1: View {
    @State private var price = 40.0...120.0

    var body: some View {
        VStack {
            Ily2aSlider("Price", range: $price, in: 0...200, thumbLabels: ("Lowest price", "Highest price"))
        }
    }
}

private struct SliderExample2: View {
    @State private var zoom = 1.0

    var body: some View {
        VStack {
            Ily2aSlider("Zoom", value: $zoom, in: 0.5...4, step: 0.1) {
                $0.formatted(.percent.precision(.fractionLength(0)))
            }
        }
    }
}

private struct SliderExample3: View {
    @State private var storage = 90.0

    var body: some View {
        VStack {
            VStack(spacing: 24) {
                Ily2aSlider("Storage", value: $storage, error: "You've got 80 GB left.")
                Ily2aSlider("Bass", value: $storage).disabled(true)
            }
        }
    }
}

private struct SelectClip: View {
    @State private var role: String? = "Designer"

    var body: some View {
        VStack {
            Select(
                "Role", selection: $role,
                options: ["Designer", "Engineer", "Design engineer"],
                description: "What you do most days."
            )
        }
    }
}

private struct SelectUsage: View {
    @State private var role: String?

    var body: some View {
        VStack {
            Select("Role", selection: $role, options: ["Designer", "Engineer"])
        }
    }
}

private struct SelectExample1: View {
    nonisolated enum Plan {
        case free, pro, team
    }
    @State private var plan: Plan?

    var body: some View {
        VStack {
            Select("Plan", selection: $plan, options: [
                SelectOption("Free", value: Plan.free),
                SelectOption("Pro", value: Plan.pro),
                SelectOption("Team", value: Plan.team, disabled: true),
            ])
        }
    }
}

private struct SelectExample2: View {
    @State private var city: String?

    var body: some View {
        VStack {
            Select("City", selection: $city, groups: [
                SelectGroup("Europe", options: ["Lisbon", "Paris"]),
                SelectGroup("Africa", options: ["Casablanca", "Tunis"]),
            ])
        }
    }
}

private struct SelectExample3: View {
    @State private var skills: Set = ["Motion"]

    var body: some View {
        VStack {
            Select("Skills", selection: $skills, options: ["Figma", "Motion", "SwiftUI"])
        }
    }
}

private struct TabsClip: View {
    @State private var step = "design"

    var body: some View {
        VStack {
            Tabs("Process", selection: $step) {
                Text("Design").tag("design")
                Text("Build it").tag("build")
                Text("Ship").tag("ship")
            } panel: { step in
                Text(step == "design" ? "Draw it until it's obvious." : step == "build" ? "Then make it move like it should." : "Then let people break it.")
            }
        }
    }
}

private struct TabsUsage: View {
    @State private var tab = "code"

    var body: some View {
        VStack {
            Tabs("Example", selection: $tab) {
                Text("Preview").tag("preview")
                Text("Code").tag("code")
            } panel: { tab in
                Text(tab == "code" ? "The code." : "The preview.")
            }
        }
    }
}

private struct TabsExample1: View {
    @State private var page = "you"

    var body: some View {
        VStack {
            Tabs("Settings", selection: $page, axis: .vertical) {
                Text("You").tag("you")
                Text("Alerts").tag("alerts")
            } panel: { page in
                Text(page == "you" ? "Your name and photo." : "When to bother you.")
            }
        }
    }
}

private struct TabsExample2: View {
    @State private var feed = "all"

    var body: some View {
        VStack {
            Tabs("Feed", selection: $feed) {
                Text("All").tag("all")
                Text("Following").tag("following")
            }
        }
    }
}

private struct ToastClip: View {
    struct ContentPage: View { var body: some View { Text("Hi") } }
    func upload() async throws {}

    var body: some View {
        VStack {
            Button("Save") { toast("Changes saved", type: .success) }
            Button("Archive") {
                toast("Message archived", action: ToastAction("Undo") { print("Back") })
            }
            Button("Send") {
                toast("Couldn't send", description: "Check your connection, then try again.", type: .error)
            }
        }
    }
}

private struct ToastUsage: View {
    struct ContentPage: View { var body: some View { Text("Hi") } }
    func upload() async throws {}

    var body: some View {
        VStack {
            Button("Save") { toast("Changes saved", type: .success) }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                // Once, on your app's first view:
                .toaster()
        }
    }
}

private struct ToastExample1: View {
    struct ContentPage: View { var body: some View { Text("Hi") } }
    func upload() async throws {}

    var body: some View {
        VStack {
            Button("Upload") {
                Task {
                    let id = toast("Uploading", type: .loading)
                    do {
                        try await upload()
                        toast("Uploaded", type: .success, id: id)
                    } catch {
                        toast("Couldn't upload", type: .error, id: id)
                    }
                }
            }
        }
    }
}

private struct ToastExample2: View {
    struct ContentPage: View { var body: some View { Text("Hi") } }
    func upload() async throws {}
    @State private var update: UUID?

    var body: some View {
        VStack {
            Button("Check for updates") {
                update = toast("There's a new version", type: .info, duration: nil)
            }
            Button("Never mind") {
                if let update { dismissToast(update) }
            }
        }
    }
}

private struct ToastExample3: View {
    struct ContentPage: View { var body: some View { Text("Hi") } }
    func upload() async throws {}

    var body: some View {
        VStack {
            ContentPage()
                .toaster(side: .top)
        }
    }
}

private struct OtpInputClip: View {
    struct API {
        func verify(_ code: String) async throws -> Bool { true }
    }
    let api = API()
    func openApp() {}
    func resend() {}
    @State private var code = ""

    var body: some View {
        VStack {
            OTPInput("Login code", code: $code, onVerify: { code in
                try await api.verify(code)
            }, onVerified: {
                openApp()
            })
        }
    }
}

private struct OtpInputUsage: View {
    struct API {
        func verify(_ code: String) async throws -> Bool { true }
    }
    let api = API()
    func openApp() {}
    func resend() {}
    @State private var code = ""

    var body: some View {
        VStack {
            OTPInput("Login code", code: $code, onVerify: { code in
                try await Task.sleep(for: .seconds(1))
                return code == "123456"
            })
        }
    }
}

private struct OtpInputExample1: View {
    struct API {
        func verify(_ code: String) async throws -> Bool { true }
    }
    let api = API()
    func openApp() {}
    func resend() {}
    @State private var code = ""
    @State private var error: String?

    var body: some View {
        VStack {
            OTPInput("Code", code: $code, error: error)
                .onChange(of: code) { error = nil }
            Button("Go on") { error = code.count == 6 ? nil : "It has six digits." }
        }
    }
}

private struct OtpInputExample2: View {
    struct API {
        func verify(_ code: String) async throws -> Bool { true }
    }
    let api = API()
    func openApp() {}
    func resend() {}
    @State private var code = ""

    var body: some View {
        VStack {
            OTPInput("Invite code", code: $code, length: 8, digitsOnly: false)
        }
    }
}

private struct SearchBarClip: View {
    func search(_ query: String) {}
    @State private var query = ""

    var body: some View {
        VStack {
            SearchBar("Search components", text: $query)
        }
    }
}

private struct SearchBarUsage: View {
    func search(_ query: String) {}
    @State private var query = ""

    var body: some View {
        VStack {
            SearchBar("Search", text: $query)
        }
    }
}

private struct SearchBarExample1: View {
    func search(_ query: String) {}
    @State private var query = ""

    var body: some View {
        VStack {
            SearchBar("Search songs", text: $query, prompt: "A song, or an artist")
                .onSubmit { search(query) }
        }
    }
}

private struct SearchBarExample2: View {
    func search(_ query: String) {}
    @State private var query = ""

    var body: some View {
        VStack {
            SearchBar("Search", text: $query, size: .sm)
            SearchBar("Search", text: $query)
            SearchBar("Search", text: $query, size: .lg)
        }
    }
}

private struct AccordionClip: View {

    var body: some View {
        VStack {
            Accordion(open: "yours") {
                AccordionItem("Is the code mine?", id: "yours") {
                    Text("Yes. It's copied into your app, and it's yours to change.")
                }
                AccordionItem("Will it match my app?") {
                    Text("Yes. It follows your theme's colours and corners.")
                }
                AccordionItem("What about updates?") {
                    Text("Add it again, and it asks before it writes over your changes.")
                }
            }
        }
    }
}

private struct AccordionUsage: View {

    var body: some View {
        VStack {
            Accordion {
                AccordionItem("Is the code mine?") {
                    Text("Yes. It's copied into your app.")
                }
                AccordionItem("What about updates?") {
                    Text("Add it again.")
                }
            }
        }
    }
}

private struct AccordionExample1: View {

    var body: some View {
        VStack {
            Accordion(open: "ship", multiple: true) {
                AccordionItem("Shipping", id: "ship") { Text("Two days, or three.") }
                AccordionItem("Returns") { Text("Within a month.") }
            }
        }
    }
}

private struct ProgressClip: View {
    @State private var done = 0.0

    var body: some View {
        VStack {
            ProgressView("Exporting video", value: done)
                .progressViewStyle(.ily2a)
            HStack(spacing: 12) {
                Button("Add 25%") { done = min(1, done + 0.25) }
                Button("Finish") { done = 1 }
                Button("Reset") { done = 0 }
            }
            .buttonStyle(.bordered)
        }
    }
}

private struct ProgressUsage: View {
    @State private var done = 0.4

    var body: some View {
        VStack {
            ProgressView("Exporting video", value: done)
                .progressViewStyle(.ily2a)
        }
    }
}

private struct ProgressExample1: View {

    var body: some View {
        VStack {
            ProgressView("Uploading", value: 0.6)
                .progressViewStyle(.ily2a)
                .ily2aError("The connection dropped.")
        }
    }
}

private struct ProgressExample2: View {

    var body: some View {
        VStack {
            ProgressView("Looking for songs")
                .progressViewStyle(.ily2a)
        }
    }
}

private struct ProgressExample3: View {

    var body: some View {
        VStack {
            ProgressView(value: 3, total: 12) {
                Text("Copying files")
            } currentValueLabel: {
                Text("3 of 12")
            }
            .progressViewStyle(.ily2a)
        }
    }
}

private struct AvatarClip: View {

    var body: some View {
        VStack {
            HStack(spacing: 12) {
                Avatar("Ada Lovelace", size: .sm)
                Avatar("Grace Hopper")
                Avatar("Margaret Hamilton", image: Image("margaret"), size: .lg)
            }
            AvatarGroup("Who's here", max: 3) {
                Avatar("Ada Lovelace")
                Avatar("Grace Hopper")
                Avatar("Margaret Hamilton", image: Image("margaret"))
                Avatar("Katherine Johnson")
                Avatar("Radia Perlman")
            }
        }
    }
}

private struct AvatarUsage: View {

    var body: some View {
        VStack {
            Avatar("Ada Lovelace", url: URL(string: "https://example.com/ada.jpg"))
        }
    }
}

private struct AvatarExample1: View {

    var body: some View {
        VStack {
            HStack(spacing: 12) {
                Avatar("Ada Lovelace", size: .sm)
                    .accessibilityHidden(true)
                Text("Ada Lovelace")
            }
        }
    }
}

private struct AvatarExample2: View {

    var body: some View {
        VStack {
            AvatarGroup("Who's here", max: 3, size: .lg) {
                ForEach(["Ada Lovelace", "Grace Hopper", "Kofi Mensah", "Radia Perlman", "Alan Kay"], id: \.self) { name in
                    Avatar(name)
                }
            }
        }
    }
}

private struct BadgeClip: View {

    var body: some View {
        VStack {
            HStack {
                Badge("Draft")
                Badge("New", variant: .primary)
                Badge("Beta", variant: .glass)
                Badge("Failed", variant: .destructive)
            }
            HStack {
                Badge("Away", dot: .still)
                Badge("Live", dot: .live)
            }
        }
    }
}

private struct BadgeUsage: View {

    var body: some View {
        VStack {
            Badge("New", variant: .primary)
        }
    }
}

private struct BadgeExample1: View {

    var body: some View {
        VStack {
            Badge("On air", variant: .glass, dot: .live)
        }
    }
}

private struct AlertClip: View {
    func retry() {}
    @State private var failed = true

    var body: some View {
        VStack {
            Ily2aAlert("Changes saved", kind: .success)
            Ily2aAlert("Almost out of space", message: "2 GB left.", kind: .warning)
            if failed {
                Ily2aAlert(
                    "Couldn't save", message: "Check your connection, then try again.",
                    kind: .error, onClose: { failed = false }
                )
            }
        }
    }
}

private struct AlertUsage: View {
    func retry() {}

    var body: some View {
        VStack {
            Ily2aAlert("Almost out of space", message: "2 GB left.", kind: .warning)
        }
    }
}

private struct AlertExample1: View {
    func retry() {}

    var body: some View {
        VStack {
            Ily2aAlert("Couldn't sync", message: "Your notes are safe on this phone.", kind: .error) {
                Button("Try again") { retry() }
            }
        }
    }
}

private struct AlertDialogClip: View {
    func delete() async throws {}
    func publish() async throws {}
    @State private var isAsking = false

    var body: some View {
        VStack {
            Button("Delete project") { isAsking = true }
                .buttonStyle(.ily2a(.destructive))
                .alertDialog(
                    "Delete this project?", description: "Its files go too, and there's no way back.",
                    isPresented: $isAsking, confirm: "Delete it"
                ) {
                    try await delete()
                }
        }
    }
}

private struct AlertDialogUsage: View {
    func delete() async throws {}
    func publish() async throws {}
    @State private var isAsking = false

    var body: some View {
        VStack {
            Button("Delete") { isAsking = true }
                .alertDialog("Delete this note?", isPresented: $isAsking, confirm: "Delete it") {
                    print("Gone")
                }
        }
    }
}

private struct AlertDialogExample1: View {
    func delete() async throws {}
    func publish() async throws {}
    @State private var isAsking = false

    var body: some View {
        VStack {
            Button("Publish") { isAsking = true }
                .alertDialog(
                    "Publish it now?", isPresented: $isAsking,
                    confirm: "Publish", cancel: "Not yet", variant: .primary,
                    error: "It didn't go out. Try again."
                ) {
                    try await publish()
                }
        }
    }
}

private struct LoadingClip: View {
    func load() async {}

    var body: some View {
        VStack {
            Spinner()
            Spinner(size: 32)
            Spinner(size: 48).foregroundStyle(.tint)

            // It fills, then ends as a tick:
            Spinner(size: 48, progress: 0.6)
            Spinner(size: 48, done: true)
        }
    }
}

private struct LoadingUsage: View {
    func load() async {}

    var body: some View {
        VStack {
            Spinner(label: "Loading songs")
        }
    }
}

private struct LoadingExample1: View {
    func load() async {}
    @State private var isLoading = false
    @State private var showsRing = false

    var body: some View {
        VStack {
            Button("Load") {
                Task {
                    isLoading = true
                    await load()
                    isLoading = false
                }
            }
            .overlay(alignment: .trailing) { if showsRing { Spinner() } }
            .showsSpinner(while: isLoading, $showsRing)
        }
    }
}

private struct SkeletonClip: View {
    func load() async {}

    var body: some View {
        VStack {
            HStack(alignment: .top, spacing: 12) {
                Skeleton(radius: 20).frame(width: 40, height: 40)
                SkeletonText()
            }
        }
    }
}

private struct SkeletonExample1: View {
    func load() async {}

    var body: some View {
        VStack {
            VStack(alignment: .leading, spacing: 12) {
                Skeleton().frame(height: 160)
                SkeletonText(lines: 2)
            }
            .accessibilityElement()
            .accessibilityLabel("Loading")
        }
    }
}

private struct ShimmerClip: View {

    var body: some View {
        VStack {
            Text("Drafting a reply…")
                .font(.title3.weight(.medium))
                .shimmer()
            Text("Reading 12 files")
                .font(.footnote)
                .shimmer()
        }
    }
}

private struct ShimmerUsage: View {

    var body: some View {
        VStack {
            Text("Drafting a reply…")
                .shimmer()
        }
    }
}

private struct CodeBlockClip: View {
    let highlighted = AttributedString("let songs = 12")
    let log = "One\nTwo"

    var body: some View {
        VStack {
            CodeBlock("""
            struct Hello: View {
                var body: some View {
                    Text("Hello")
                }
            }
            """, title: "Hello.swift", lineNumbers: true)

            CodeBlock("npx shadcn add button\nnpx shadcn add input", prompt: "$")
        }
    }
}

private struct CodeBlockUsage: View {
    let highlighted = AttributedString("let songs = 12")
    let log = "One\nTwo"

    var body: some View {
        VStack {
            CodeBlock("print(\"Hello\")", title: "Hello.swift")
        }
    }
}

private struct CodeBlockExample1: View {
    let highlighted = AttributedString("let songs = 12")
    let log = "One\nTwo"

    var body: some View {
        VStack {
            CodeBlock("let songs = 12", title: "Song.swift", highlighted: highlighted)
        }
    }
}

private struct CodeBlockExample2: View {
    let highlighted = AttributedString("let songs = 12")
    let log = "One\nTwo"

    var body: some View {
        VStack {
            CodeBlock(log, title: "search_docs", wrap: true, maxLines: 8)
        }
    }
}

private struct TimelineClip: View {

    var body: some View {
        VStack {
            EventTimeline("Project") {
                TimelineEvent("Design approved", time: "June 2", status: .complete) {
                    Text("With two small changes.")
                }
                TimelineEvent("Building", time: "Since June 9", status: .current)
                TimelineEvent("Launch", time: "June 30", status: .upcoming)
            }
        }
    }
}

private struct TimelineUsage: View {

    var body: some View {
        VStack {
            EventTimeline("Activity") {
                TimelineEvent("Published", time: "Today")
                TimelineEvent("Draft saved", time: "Yesterday")
            }
        }
    }
}

private struct TimelineExample1: View {

    var body: some View {
        VStack {
            EventTimeline("Changelog") {
                TimelineEvent("Dark icons", time: "June", glyph: Glyph("M12 4V20M20 12H4")) {
                    Text("Pick one in Settings.")
                }
                TimelineEvent("A faster search", time: "May", glyph: .tick)
            }
        }
    }
}

private struct TextRevealClip: View {

    var body: some View {
        VStack {
            TextReveal("Light finds the words, one letter at a time.", lit: true)
                .font(.largeTitle.bold())
            TextReveal("Then it waits for the next line.", delay: 1.2)
        }
    }
}

private struct TextRevealUsage: View {

    var body: some View {
        VStack {
            TextReveal("Say hello to your new home.")
                .font(.largeTitle.bold())
        }
    }
}

private struct TextRevealExample1: View {
    @State private var times = 0

    var body: some View {
        VStack {
            TextReveal("One more time.", lit: true)
                .id(times)
            Button("Play it again") { times += 1 }
        }
    }
}

private struct CalendarClip: View {
    @State private var day: Date?

    var body: some View {
        VStack {
            Ily2aCalendar(selection: $day) { date in
                Calendar.current.isDateInWeekend(date)
            }
        }
    }
}

private struct CalendarUsage: View {
    @State private var day: Date?

    var body: some View {
        VStack {
            Ily2aCalendar(selection: $day)
        }
    }
}

private struct CalendarExample1: View {
    @State private var stay: ClosedRange<Date>?

    var body: some View {
        VStack {
            Ily2aCalendar(range: $stay)
        }
    }
}

private struct CalendarExample2: View {
    @State private var shifts: Set<Date> = []

    var body: some View {
        VStack {
            Ily2aCalendar(selection: $shifts)
        }
    }
}

private struct CalendarExample3: View {
    @State private var birthday: Date?

    var body: some View {
        VStack {
            Ily2aCalendar(
                selection: $birthday, in: Date.distantPast...Date.now, monthPicker: true,
                isUnavailable: { Calendar.current.isDateInWeekend($0) }
            )
        }
    }
}

private struct DatePickerClip: View {
    let friday = Date.now
    let sunday = Date.now.addingTimeInterval(172_800)
    @State private var day: Date?

    var body: some View {
        VStack {
            DateField("Delivery day", selection: $day, presets: [
                DatePreset("Today", value: .now),
                DatePreset("Tomorrow", value: .now.addingTimeInterval(86_400)),
            ])
        }
    }
}

private struct DatePickerUsage: View {
    let friday = Date.now
    let sunday = Date.now.addingTimeInterval(172_800)
    @State private var day: Date?

    var body: some View {
        VStack {
            DateField("Delivery day", selection: $day)
        }
    }
}

private struct DatePickerExample1: View {
    let friday = Date.now
    let sunday = Date.now.addingTimeInterval(172_800)
    @State private var stay: ClosedRange<Date>?

    var body: some View {
        VStack {
            DateField("Your stay", range: $stay, in: Date.now...Date.distantFuture, presets: [
                DatePreset("This weekend", value: friday...sunday),
            ])
        }
    }
}

private struct DatePickerExample2: View {
    let friday = Date.now
    let sunday = Date.now.addingTimeInterval(172_800)
    @State private var birthday: Date?

    var body: some View {
        VStack {
            DateField("Birthday", selection: $birthday, in: Date.distantPast...Date.now, monthPicker: true)
        }
    }
}

private struct CarouselClip: View {
    let photos = ["Hills", "Sea", "Night"]

    var body: some View {
        VStack {
            Carousel("Projects") {
                ForEach(["Portfolio", "Library", "Notes", "Radio"], id: \.self) { name in
                    Text(name)
                        .font(.title3.bold())
                        .frame(maxWidth: .infinity, minHeight: 180)
                        .background(.quaternary, in: .rect(cornerRadius: 12))
                }
            }
        }
    }
}

private struct CarouselUsage: View {
    let photos = ["Hills", "Sea", "Night"]

    var body: some View {
        VStack {
            Carousel("Photos") {
                Image("Hills").resizable().scaledToFit()
                Image("Sea").resizable().scaledToFit()
            }
        }
    }
}

private struct CarouselExample1: View {
    let photos = ["Hills", "Sea", "Night"]

    var body: some View {
        VStack {
            Carousel("Stories", autoplay: .seconds(5), loop: true) {
                ForEach(photos, id: \.self) { Image($0).resizable().scaledToFit() }
            }
        }
    }
}

private struct CarouselExample2: View {
    let photos = ["Hills", "Sea", "Night"]

    var body: some View {
        VStack {
            Carousel("Albums", perView: 3) {
                ForEach(photos, id: \.self) { Image($0).resizable().scaledToFit() }
            }
        }
    }
}

private struct ComboboxClip: View {
    @State private var city: String?

    var body: some View {
        VStack {
            Combobox(
                "City", selection: $city,
                options: ["Amsterdam", "Berlin", "Casablanca", "Lisbon", "London", "Marrakesh", "Paris"],
                prompt: "Type to search"
            )
        }
    }
}

private struct ComboboxUsage: View {
    @State private var city: String?

    var body: some View {
        VStack {
            Combobox("City", selection: $city, options: ["Lisbon", "London", "Paris"])
        }
    }
}

private struct ComboboxExample1: View {
    @State private var tool: String?

    var body: some View {
        VStack {
            Combobox("Tool", selection: $tool, groups: [
                ComboboxGroup("Design", options: [
                    ComboboxOption("Figma", keywords: ["sketch", "mockup"]),
                    ComboboxOption("Paper"),
                ]),
                ComboboxGroup("Code", options: [
                    ComboboxOption("Next.js", value: "next", keywords: ["react"]),
                    ComboboxOption("SwiftUI", disabled: true),
                ]),
            ])
        }
    }
}

private struct NumberInputClip: View {
    @State private var guests: Double? = 2

    var body: some View {
        VStack {
            NumberInput("Guests", value: $guests, in: 1...8, description: "Eight at most.")
        }
    }
}

private struct NumberInputUsage: View {
    @State private var guests: Double? = 2

    var body: some View {
        VStack {
            NumberInput("Guests", value: $guests, in: 1...8)
        }
    }
}

private struct NumberInputExample1: View {
    @State private var weight: Double?

    var body: some View {
        VStack {
            NumberInput("Weight in kilos", value: $weight, in: 0...50, step: 0.5, fraction: 1, prompt: "2.5")
        }
    }
}

private struct RatingClip: View {
    @State private var stars = 3

    var body: some View {
        VStack {
            Rating("Your stay", value: $stars, size: .lg)
        }
    }
}

private struct RatingUsage: View {
    @State private var stars = 0

    var body: some View {
        VStack {
            Rating("Your stay", value: $stars)
        }
    }
}

private struct RatingExample1: View {

    var body: some View {
        VStack {
            Rating("Guests say", score: 4.3, size: .sm, description: "212 reviews")
        }
    }
}

private struct RatingExample2: View {
    @State private var difficulty = 0

    var body: some View {
        VStack {
            Rating(
                "Difficulty", value: $difficulty, count: 3,
                error: difficulty == 0 ? "Pick one to go on." : nil
            )
        }
    }
}

private struct StepsClip: View {
    @State private var step = 0

    var body: some View {
        VStack {
            StepFlow("Set up your account", current: $step, titles: ["Name", "Plan", "Review"], onFinish: {
                print("Done")
            }) { step in
                Text(step == 0 ? "First, tell us who you are." : step == 1 ? "The free plan is enough to start." : "All set. One last look.")
            }
        }
    }
}

private struct StepsUsage: View {

    var body: some View {
        VStack {
            Steps {
                Step("Copy the file") { Text("Into your app's folder.") }
                Step("Use it") { Text("There's no step three.") }
            }
        }
    }
}

private struct StepsExample1: View {

    var body: some View {
        VStack {
            Steps {
                Step("Make an account", status: .complete)
                Step("Add a photo", status: .current) { Text("A square one looks best.") }
                Step("Invite a friend", status: .upcoming)
            }
        }
    }
}

private struct StepsExample2: View {
    @State private var step = 0
    @State private var name = ""

    var body: some View {
        VStack {
            StepFlow(
                "Checkout", current: $step, titles: ["Name", "Pay"],
                canGoOn: step > 0 || !name.isEmpty, finishLabel: "Pay now", onFinish: { print("Paid") }
            ) { step in
                if step == 0 {
                    TextField("Your name", text: $name)
                } else {
                    Text("Twelve euros.")
                }
            }
        }
    }
}

private struct TagInputClip: View {
    @State private var skills = ["SwiftUI", "Motion"]

    var body: some View {
        VStack {
            TagInput(
                "Skills", tags: $skills,
                suggestions: ["Figma", "Metal", "Motion", "React", "SwiftUI"],
                description: "Return or a comma adds one."
            )
        }
    }
}

private struct TagInputUsage: View {
    @State private var skills: [String] = []

    var body: some View {
        VStack {
            TagInput("Skills", tags: $skills)
        }
    }
}

private struct TagInputExample1: View {
    @State private var people: [String] = []

    var body: some View {
        VStack {
            TagInput("Invite", tags: $people) { person in
                person.contains("@") ? nil : "\(person) isn't an email address."
            }
        }
    }
}

private struct TagInputExample2: View {
    @State private var genres: [String] = []

    var body: some View {
        VStack {
            TagInput("Genres", tags: $genres, suggestions: ["Ambient", "R&B", "Synthpop"], onlySuggestions: true, max: 2)
        }
    }
}

private struct ImageZoomClip: View {
    let photo = UIImage(named: "Hills")!

    var body: some View {
        VStack {
            ImageZoom(photo, label: "A sun over hills")
                .frame(height: 240)
        }
    }
}

private struct ImageZoomUsage: View {
    let photo = UIImage(named: "Hills")!

    var body: some View {
        VStack {
            ImageZoom(UIImage(named: "Hills")!, label: "A sun over hills")
                .frame(height: 240)
        }
    }
}

private struct ImageZoomExample1: View {
    let photo = UIImage(named: "Hills")!

    var body: some View {
        VStack {
            ImageZoom(
                photo, label: "A sun over hills",
                zoomURL: URL(string: "https://example.com/hills-large.jpg"),
                caption: "Taken in June."
            )
            .frame(height: 240)
        }
    }
}

private struct ImageCropperClip: View {
    let photo = UIImage(named: "Hills")!
    @State private var crop = ImageCrop()

    var body: some View {
        VStack {
            ImageCropper("Profile photo", image: photo, crop: $crop)
        }
    }
}

private struct ImageCropperUsage: View {
    let photo = UIImage(named: "Hills")!
    @State private var crop = ImageCrop()

    var body: some View {
        VStack {
            ImageCropper("Profile photo", image: UIImage(named: "Hills")!, crop: $crop)
        }
    }
}

private struct ImageCropperExample1: View {
    let photo = UIImage(named: "Hills")!
    @State private var crop = ImageCrop()
    @State private var cover: UIImage?

    var body: some View {
        VStack {
            ImageCropper("Cover photo", image: photo, crop: $crop, frame: .rectangle(aspectRatio: 16 / 9))
            Button("Save") {
                cover = ImageCropper.crop(photo, crop, aspectRatio: 16 / 9)
            }
        }
    }
}

private struct ConversationClip: View {
    @State private var asked: [String] = []

    var body: some View {
        VStack {
            Conversation(sent: asked.count) {
                Message("Does it follow my theme?", from: .user)
                Message("Yes. It reads your colours, your corners, and the reader's text size.", from: .assistant)
                ForEach(asked.indices, id: \.self) { Message(asked[$0], from: .user) }
            }
            .safeAreaInset(edge: .bottom) {
                PromptInput { text, files in
                    asked.append(text)
                }
                .padding()
            }
        }
    }
}

private struct ConversationUsage: View {

    var body: some View {
        VStack {
            Conversation {
                Message("What can you do?", from: .user)
                Message("Plan, write, and check your work.", from: .assistant)
            }
        }
    }
}

private struct ConversationExample1: View {
    struct Line: Identifiable {
        let id = UUID()
        let text: String
        let from: MessageSender
    }
    @State private var lines = [Line(text: "What can you do?", from: .user)]

    var body: some View {
        VStack {
            Conversation(sent: lines.count(where: { $0.from == .user }), pinQuestion: true) {
                ForEach(lines) { Message($0.text, from: $0.from) }
            }
        }
    }
}

private struct MessageClip: View {
    let answer = "It reads your colours."

    var body: some View {
        VStack {
            Message("What's a view in SwiftUI?", from: .user)
            Message("A view is a value, so it's cheap to make again.", from: .assistant, status: .writing)
        }
    }
}

private struct MessageUsage: View {
    let answer = "It reads your colours."

    var body: some View {
        VStack {
            Message("Does it follow my theme?", from: .user)
            Message("Yes. It reads your colours.", from: .assistant)
        }
    }
}

private struct MessageExample1: View {
    let answer = "It reads your colours."

    var body: some View {
        VStack {
            Message("It reads your", from: .assistant, status: .failed("The answer didn't come through."), onRetry: {
                print("Trying again")
            })
            Message("It reads your colours, your", from: .assistant, status: .stopped, onRetry: {
                print("Trying again")
            })
        }
    }
}

private struct MessageExample2: View {
    let answer = "It reads your colours."

    var body: some View {
        VStack {
            Message(answer, from: .assistant) {
                Trace("Looked in 2 places") {
                    TraceStep("Read the question")
                    TraceStep("Search the docs", description: "Found 4 pages.")
                }
            } actions: {
                CopyButton(text: answer, iconOnly: true)
            }
        }
    }
}

private struct MessageExample3: View {
    let answer = "It reads your colours."

    var body: some View {
        VStack {
            Message("Set **primary** in your `Ily2aTheme`.", from: .assistant, markdown: true, avatar: {
                Avatar("Ada Lovelace", size: .sm)
            })
        }
    }
}

private struct PromptInputClip: View {
    func send(_ file: URL, _ progress: @escaping @MainActor @Sendable (Double) -> Void) async throws {}
    @State private var busy = false

    var body: some View {
        VStack {
            PromptInput("Ask about your project", busy: busy, accept: [.image], onStop: { busy = false }) { text, files in
                busy = true
            }
        }
    }
}

private struct PromptInputUsage: View {
    func send(_ file: URL, _ progress: @escaping @MainActor @Sendable (Double) -> Void) async throws {}

    var body: some View {
        VStack {
            PromptInput { text, files in
                print(text, files)
            }
        }
    }
}

private struct PromptInputExample1: View {
    func send(_ file: URL, _ progress: @escaping @MainActor @Sendable (Double) -> Void) async throws {}

    var body: some View {
        VStack {
            PromptInput(accept: [.image, .pdf], maxFiles: 4, maxSize: 5_000_000, onUpload: { file, progress in
                try await send(file, progress)
            }) { text, files in
                print(text, files)
            }
        }
    }
}

private struct AttachmentClip: View {

    var body: some View {
        VStack {
            Attachment("Hills.png", size: 840_000, image: Image("Hills"))
            Attachment("Recording.m4a", size: 12_000_000, progress: .sending(0.4))
            Attachment("Backup.zip", progress: .failed("Too big."), onRetry: {
                print("Trying again")
            })
        }
    }
}

private struct AttachmentUsage: View {

    var body: some View {
        VStack {
            Attachment("Notes.pdf", size: 240_000)
        }
    }
}

private struct AttachmentExample1: View {

    var body: some View {
        VStack {
            Message("What's in this picture?", from: .user) {
                Attachment("Hills.png", size: 840_000, image: Image("Hills"))
            }
        }
    }
}

private struct AttachmentExample2: View {
    @State private var files = ["Notes.pdf", "Plan.key"]

    var body: some View {
        VStack {
            ForEach(files, id: \.self) { file in
                Attachment(file) { files.removeAll { $0 == file } }
            }
        }
    }
}

private struct TraceClip: View {

    var body: some View {
        VStack {
            Trace("Looking it up…", running: true) {
                TraceStep("Read the question")
                TraceStep("Search the docs", description: "Found 4 pages.")
                TraceStep("Open the best one", status: .running)
                TraceStep("Write it down", status: .pending)
            }
        }
    }
}

private struct TraceUsage: View {

    var body: some View {
        VStack {
            Trace("Looked in 2 places") {
                TraceStep("Read the question")
                TraceStep("Search the docs", description: "Found 4 pages.")
            }
        }
    }
}

private struct TraceExample1: View {

    var body: some View {
        VStack {
            Trace("Looked in 2 places") {
                TraceStep("Search the docs", description: "Found 4 pages.") {
                    Text("theme, colours, radius")
                }
                TraceStep("Open the changelog", status: .failed, description: "It didn't answer.")
            }
        }
    }
}

private struct QuestionnaireClip: View {

    var body: some View {
        VStack {
            Questionnaire([
                Question(id: "kind", title: "What are you building?", options: ["A portfolio", "A shop", "An app"]),
                Question(
                    id: "needs", title: "What does it need?", description: "Pick as many as you like.",
                    options: ["Dark mode", "Motion", "Forms"], multiple: true
                ),
                Question(id: "when", title: "When does it launch?", options: ["This month", "This year"], optional: true),
            ]) { answers in
                print(answers["kind"] ?? [])
            }
        }
    }
}

private struct QuestionnaireUsage: View {

    var body: some View {
        VStack {
            Questionnaire([
                Question(id: "kind", title: "What are you building?", options: ["A portfolio", "A shop"]),
            ]) { answers in
                print(answers)
            }
        }
    }
}

private struct QuestionnaireExample1: View {

    var body: some View {
        VStack {
            Questionnaire([
                Question(id: "from", title: "How did you find us?", options: ["A friend", "A search"], other: "Something else"),
            ]) { answers in
                print(answers)
            }
        }
    }
}

private struct QuestionnaireExample2: View {

    var body: some View {
        VStack {
            Questionnaire(
                [Question(id: "kind", title: "What are you building?", options: ["A portfolio", "A shop"])],
                answers: ["kind": ["A shop"]]
            ) { _ in }
        }
    }
}

private struct MentionInputClip: View {
    func people(_ query: String) async throws -> [MentionOption] { [] }
    @State private var text = AttributedString()

    var body: some View {
        VStack {
            MentionInput("Comment", text: $text, triggers: [
                MentionTrigger("@", options: [
                    MentionOption("Ada Lovelace", description: "Engineering"),
                    MentionOption("Grace Hopper", description: "Navy"),
                    MentionOption("Kofi Mensah", description: "Design"),
                ]),
            ], prompt: "Type @ to name someone")
        }
    }
}

private struct MentionInputUsage: View {
    func people(_ query: String) async throws -> [MentionOption] { [] }
    @State private var text = AttributedString()

    var body: some View {
        VStack {
            MentionInput("Comment", text: $text, triggers: [
                MentionTrigger("@", options: [MentionOption("Ada Lovelace"), MentionOption("Grace Hopper")]),
            ])
        }
    }
}

private struct MentionInputExample1: View {
    func people(_ query: String) async throws -> [MentionOption] { [] }
    @State private var text = AttributedString()

    var body: some View {
        VStack {
            MentionInput("Comment", text: $text, triggers: [
                MentionTrigger("@", options: [MentionOption("Ada Lovelace", id: "ada")]),
            ])
            Text(text.mentions.map(\.label).joined(separator: ", "))
        }
    }
}

private struct MentionInputExample2: View {
    func people(_ query: String) async throws -> [MentionOption] { [] }
    @State private var text = AttributedString()

    var body: some View {
        VStack {
            MentionInput("Comment", text: $text, triggers: [
                MentionTrigger("@") { query in try await people(query) },
            ], empty: "Nobody by that name.") { person in
                Avatar(person.label, size: .sm)
            }
        }
    }
}

private struct SortableListClip: View {
    struct Song: Identifiable { let id: String }
    @State private var songs = ["Kiss Land", "Adaptation", "Belong to the World", "Wanderlust"].map(Song.init)

    var body: some View {
        VStack {
            SortableList("Up next", items: $songs) { song in
                Text(song.id)
            }
        }
    }
}

private struct SortableListUsage: View {
    struct Chore: Identifiable { let id: String }
    @State private var chores = ["Water the plants", "Call home", "Bake bread"].map(Chore.init)

    var body: some View {
        VStack {
            SortableList("Today", items: $chores) { chore in
                Text(chore.id)
            }
        }
    }
}

private struct TabBarClip: View {
    @State private var page = "home"
    let home = Glyph("M4 11L12 4L20 11V20H4Z")

    var body: some View {
        VStack {
            FloatingTabBar("Main", selection: $page, items: [
                TabBarItem("Home", icon: home, value: "home"),
                TabBarItem("Inbox", icon: .inbox, value: "inbox", badge: 3),
            ]) { page in
                switch page {
                case "home": Text("Home")
                default: Text("Inbox")
                }
            }
        }
    }
}

private struct TabBarUsage: View {
    @State private var page = "home"
    let home = Glyph("M4 11L12 4L20 11V20H4Z")

    var body: some View {
        VStack {
            FloatingTabBar("Main", selection: $page, items: [
                TabBarItem("Home", icon: home, value: "home"),
                TabBarItem("Inbox", icon: .inbox, value: "inbox"),
            ]) { page in
                ScrollView { Text(page) }
            }
        }
    }
}

private struct TabBarExample1: View {

    var body: some View {
        VStack {
            NavigationStack {
                List(1..<21) { Text("Letter \($0)") }
                    .navigationTitle("Inbox")
                    .aboveTabBar()
            }
        }
    }
}

private struct TabBarExample2: View {
    @State private var page = "home"
    @State private var place = ScrollPosition()
    let home = Glyph("M4 11L12 4L20 11V20H4Z")

    var body: some View {
        VStack {
            FloatingTabBar("Main", selection: $page, items: [TabBarItem("Home", icon: home, value: "home")]) { _ in
                ScrollView { Text("A long page") }.scrollPosition($place)
            } onReselect: { _ in
                withAnimation { place.scrollTo(edge: .top) }
            }
        }
    }
}

private struct TabBarExample3: View {
    @State private var page = "home"
    let home = Glyph("M4 11L12 4L20 11V20H4Z")

    var body: some View {
        VStack {
            FloatingTabBar("Main", selection: $page, items: [TabBarItem("Home", icon: home, value: "home")]) { page in
                Text(page)
            } end: {
                Button { } label: { Glyph.plus.icon(20) }
                    .buttonStyle(.ily2a(size: .icon))
                    .accessibilityLabel("Write a note")
            }
        }
    }
}

private struct DropdownMenuClip: View {
    @State private var hidden = false
    let bin = Glyph("M4 7H20M9 7V4H15V7M6 7L7 20H17L18 7")

    var body: some View {
        VStack {
            DropdownMenu("File options") {
                DropdownSubmenu("Move to") {
                    DropdownItem("Archive") { }
                    DropdownItem("Drafts") { }
                }
                DropdownDivider()
                DropdownToggle("Show hidden files", isOn: $hidden)
                DropdownItem("Delete", icon: bin, role: .destructive) { }
            } trigger: {
                Glyph.more.icon(20)
            }
            .buttonStyle(.ily2a(.glass, size: .icon))
        }
    }
}

private struct DropdownMenuUsage: View {
    let bin = Glyph("M4 7H20M9 7V4H15V7M6 7L7 20H17L18 7")

    var body: some View {
        VStack {
            DropdownMenu("File options") {
                DropdownItem("Rename") { }
                DropdownItem("Delete", role: .destructive) { }
            } trigger: {
                Glyph.more.icon(20)
            }
            .buttonStyle(.ily2a(.glass, size: .icon))
        }
    }
}

private struct DropdownMenuExample1: View {
    let bin = Glyph("M4 7H20M9 7V4H15V7M6 7L7 20H17L18 7")

    var body: some View {
        VStack {
            ItemRow("Ada Lovelace", description: "The notes are ready.")
                .dropdownMenu("Letter options") {
                    DropdownItem("Pin") { }
                    DropdownItem("Archive") { }
                }
        }
    }
}

private struct DropdownMenuExample2: View {
    let bin = Glyph("M4 7H20M9 7V4H15V7M6 7L7 20H17L18 7")
    @State private var sort = "name"

    var body: some View {
        VStack {
            DropdownMenu("Sort") {
                DropdownLabel("Sort by")
                DropdownChoice("Name", value: "name", selection: $sort)
                DropdownChoice("Date", value: "date", selection: $sort)
            } trigger: {
                Text("Sort")
            }
            .buttonStyle(.ily2a(.glass))
        }
    }
}

private struct HoldButtonClip: View {

    var body: some View {
        VStack {
            HoldButton("Hold to delete") { }
            HoldButton("Hold to pay", tone: .primary) { }
        }
    }
}

private struct HoldButtonUsage: View {

    var body: some View {
        VStack {
            HoldButton("Hold to delete") {
                print("Deleted")
            }
        }
    }
}

private struct HoldButtonExample1: View {

    var body: some View {
        VStack {
            HoldButton("Hold to send", hint: "A little longer", tone: .primary, seconds: 0.8) {
                print("Sent")
            }
        }
    }
}

private struct HoldButtonExample2: View {

    var body: some View {
        VStack {
            HoldButton("Hold to delete the project") { }
                .environment(\.ily2aFullWidth, true)
        }
    }
}

private struct PullToRefreshClip: View {
    @State private var letters = ["Letter 1", "Letter 2"]

    var body: some View {
        VStack {
            ScrollView {
                ForEach(letters, id: \.self) { Text($0) }
            }
            .pullToRefresh {
                try? await Task.sleep(for: .seconds(1))
                letters.insert("A new letter", at: 0)
            }
        }
    }
}

private struct PullToRefreshUsage: View {

    var body: some View {
        VStack {
            ScrollView {
                Text("Your letters")
            }
            .pullToRefresh {
                // Load them again.
            }
        }
    }
}

private struct TimeInputClip: View {
    @State private var start: ClockTime? = ClockTime(9)

    var body: some View {
        VStack {
            TimeField("Starts at", selection: $start, step: 15, presets: [
                ("Morning", ClockTime(9)),
                ("Noon", ClockTime(12)),
            ])
        }
    }
}

private struct TimeInputUsage: View {
    @State private var start: ClockTime?

    var body: some View {
        VStack {
            TimeField("Starts at", selection: $start)
        }
    }
}

private struct TimeInputExample1: View {
    @State private var delivery: ClockTime? = ClockTime(17, 30)

    var body: some View {
        VStack {
            TimeField("Delivery", selection: $delivery, in: ClockTime(8)...ClockTime(20), description: "Between eight and eight.")
        }
    }
}

private struct TimeInputExample2: View {
    @State private var day: Date?
    @State private var time: ClockTime?

    var body: some View {
        VStack {
            DateField("Day", selection: $day)
            TimeField("Time", selection: $time)
            Button("Save") {
                if let day, let start = time?.on(day) { print(start) }
            }
        }
    }
}

private struct ItemClip: View {
    let bin = Glyph("M4 7H20M9 7V4H15V7M6 7L7 20H17L18 7")

    var body: some View {
        VStack {
            ItemGroup("Inbox") {
                ItemRow("Ada Lovelace", description: "The notes are ready.") { Avatar("Ada Lovelace") }
                    .onPress { }
                    .swipeable(trailing: [ItemAction("Delete", icon: bin, tone: .destructive) { }])
                ItemRow("Grace Hopper", description: "Found the bug.") { Avatar("Grace Hopper") } end: { Badge("New") }
                    .onPress { }
            }
        }
    }
}

private struct ItemUsage: View {
    let bin = Glyph("M4 7H20M9 7V4H15V7M6 7L7 20H17L18 7")

    var body: some View {
        VStack {
            ItemRow("Ada Lovelace", description: "The notes are ready.") {
                Avatar("Ada Lovelace")
            }
            .onPress { print("Opened") }
        }
    }
}

private struct ItemExample1: View {
    let bin = Glyph("M4 7H20M9 7V4H15V7M6 7L7 20H17L18 7")

    var body: some View {
        VStack {
            ItemRow("Alan Turing", description: "Can we talk about the machine?")
                .swipeable(
                    leading: [ItemAction("Pin", icon: .plus, tone: .primary) { }],
                    trailing: [ItemAction("Delete", icon: bin, tone: .destructive) { }],
                    fullSwipe: false
                )
        }
    }
}

private struct ItemExample2: View {
    let bin = Glyph("M4 7H20M9 7V4H15V7M6 7L7 20H17L18 7")

    var body: some View {
        VStack {
            ItemRow("Plain")
            ItemRow("Storage", description: "4 GB left", variant: .outline) { EmptyView() } end: { Badge("Nearly full") }
            ItemRow("Plan", variant: .glass)
        }
    }
}

private struct EmptyClip: View {

    var body: some View {
        VStack {
            EmptyState("No messages yet", icon: .inbox) {
                Text("When someone writes to you, it lands here.")
            } action: {
                Button("Write one") { }.buttonStyle(.ily2a)
            }
        }
    }
}

private struct EmptyUsage: View {

    var body: some View {
        VStack {
            EmptyState("No messages yet", icon: .inbox) {
                Text("When someone writes to you, it lands here.")
            }
        }
    }
}

private struct VoiceInputClip: View {
    @State private var note = ""

    var body: some View {
        VStack {
            VoiceInput(text: $note)
            Text(note)
        }
    }
}

private struct VoiceInputUsage: View {
    @State private var note = ""

    var body: some View {
        VStack {
            VoiceInput(text: $note)
        }
    }
}

private struct VoiceInputExample1: View {
    @State private var note = ""

    var body: some View {
        VStack {
            VoiceInput(text: $note, prompt: "Parlez", source: .speech(in: Locale(identifier: "fr_FR")))
        }
    }
}

private struct VoiceInputExample2: View {
    @State private var note = ""
    let service = VoiceSource {
        AsyncThrowingStream { out in
            out.yield(.level(0.6))
            out.yield(.words("What it heard"))
            out.finish()
        }
    }

    var body: some View {
        VStack {
            VoiceInput(text: $note, source: service)
        }
    }
}

private struct CompareClip: View {
    struct Photo: View {
        var body: some View { Color.purple.frame(height: 240) }
    }

    var body: some View {
        VStack {
            Compare("The hills, in grey and in colour") {
                Photo().saturation(0)
            } after: {
                Photo()
            }
        }
    }
}

private struct CompareUsage: View {
    struct Photo: View {
        var body: some View { Color.purple.frame(height: 240) }
    }

    var body: some View {
        VStack {
            Compare("The kitchen, before and after") {
                Image("before").resizable().scaledToFit()
            } after: {
                Image("after").resizable().scaledToFit()
            }
        }
    }
}

private struct CompareExample1: View {
    struct Photo: View {
        var body: some View { Color.purple.frame(height: 240) }
    }

    var body: some View {
        VStack {
            Compare("Two drafts of the cover", start: 0.3, names: ("Draft", "Final")) {
                Image("draft").resizable().scaledToFit()
            } after: {
                Image("final").resizable().scaledToFit()
            }
        }
    }
}

private struct CardStackClip: View {
    struct Quote: Identifiable {
        let id = UUID()
        let words: String
    }
    let quotes = [Quote(words: "I read the source in one sitting."), Quote(words: "It answers before I ask.")]

    var body: some View {
        VStack {
            CardStack("What people say", items: quotes) { quote in
                Text(quote.words)
                    .frame(maxWidth: .infinity, minHeight: 180)
                    .background(.background, in: .rect(cornerRadius: 18))
            }
        }
    }
}

private struct CardStackUsage: View {
    struct Quote: Identifiable {
        let id = UUID()
        let words: String
    }
    let quotes = [Quote(words: "I read the source in one sitting."), Quote(words: "It answers before I ask.")]

    var body: some View {
        VStack {
            CardStack("What people say", items: quotes) { quote in
                Text(quote.words)
                    .frame(maxWidth: .infinity, minHeight: 180)
                    .background(.background, in: .rect(cornerRadius: 18))
            }
        }
    }
}

private struct CardStackExample1: View {
    struct Quote: Identifiable {
        let id = UUID()
        let words: String
    }
    let quotes = [Quote(words: "I read the source in one sitting."), Quote(words: "It answers before I ask.")]

    var body: some View {
        VStack {
            CardStack("Quotes", items: quotes, loops: false, names: ("Skip", "Keep")) { quote in
                Text(quote.words).frame(maxWidth: .infinity, minHeight: 180)
            } onSwipe: { quote, side in
                if side == .right { print("Kept", quote.words) }
            }
        }
    }
}

private struct MeterClip: View {
    @State private var used = 0.62

    var body: some View {
        VStack {
            Meter("Storage", value: used, high: 0.9)
            Button("Add a film") { used = min(1, used + 0.15) }
        }
    }
}

private struct MeterUsage: View {

    var body: some View {
        VStack {
            Meter("Storage", value: 0.62, high: 0.9)
        }
    }
}

private struct MeterExample1: View {

    var body: some View {
        VStack {
            Meter("Messages this month", value: 820, in: 0...1000) { "\(Int($0)) of 1,000" }
        }
    }
}

private struct MarkerClip: View {

    var body: some View {
        VStack {
            ChatMarker("Today")
            Message("Does it follow my theme?", from: .user)
            Message("Yes. It reads your colours.", from: .assistant)
            ChatMarker("Ada joined, and can read everything that was said before this")
        }
    }
}

private struct MarkerUsage: View {

    var body: some View {
        VStack {
            ChatMarker("Today")
        }
    }
}

private struct ColorPickerClip: View {
    @State private var brand = Color(red: 0.7, green: 0.68, blue: 0.78)

    var body: some View {
        VStack {
            Ily2aColorPicker("Brand color", selection: $brand, presets: [
                ColorPreset("Rose", Color(red: 1, green: 0.13, blue: 0.27)),
                ColorPreset("Moss", Color(red: 0.3, green: 0.5, blue: 0.3)),
            ])
        }
    }
}

private struct ColorPickerUsage: View {
    @State private var brand = Color.purple

    var body: some View {
        VStack {
            ColorField("Brand color", selection: $brand)
        }
    }
}

private struct ColorPickerExample1: View {
    @State private var shade = Color.black.opacity(0.4)

    var body: some View {
        VStack {
            Ily2aColorPicker("Shade", selection: $shade, opacity: true)
        }
    }
}

private struct ActivityGridClip: View {
    let days = (0..<100).map { ActivityDay(.now.addingTimeInterval(Double(-$0) * 86_400), count: $0 % 5) }

    var body: some View {
        VStack {
            ActivityGrid("Contributions", days: days) { $0 == 1 ? "1 contribution" : "\($0) contributions" }
        }
    }
}

private struct ActivityGridUsage: View {
    let days = [ActivityDay(.now, count: 3)]

    var body: some View {
        VStack {
            ActivityGrid("Workouts", days: days) { $0 == 1 ? "1 workout" : "\($0) workouts" }
        }
    }
}
