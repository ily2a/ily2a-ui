import SwiftUI

/// What the docs' videos record: `-clip rating` shows one component on its own.
/// Each scene in ClipTests ends as it began, or its page starts over by itself, so a video can loop.
enum Clip: String, CaseIterable {
    case button, input, toggle, dialog, checkbox, `switch`, slider, select, tabs, toast
    case textarea, radio, otp, search, accordion, progress, avatar, badge, alert, skeleton
    case calendar, date, carousel, combobox, number, rating, steps, tags, zoom, conversation
    case message, prompt, attachment, shimmer, trace, copy, timeline, reveal, questionnaire, cropper
    case confirm, code, mention, spinner
    case tabbar, menu, hold, pull, time, item, empty
    case voice, compare, stack, meter, marker, color, activity

    /// Where it sits: what opens over the screen starts from the middle.
    var place: Alignment {
        switch self {
        case .dialog, .confirm, .zoom: .center
        case .toast: .bottom
        default: .top
        }
    }
}

struct ClipStage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var started = false
    @State private var round = 0
    let clip: Clip

    var body: some View {
        ZStack(alignment: clip.place) {
            // A tap on nothing puts the keyboard away, and starts the cropper over.
            theme.background
                .ignoresSafeArea()
                .onTapGesture {
                    UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
                    if clip == .cropper { round += 1 }
                }
            if clip == .conversation {
                ConversationClip()
            } else if clip == .tabbar || clip == .pull {
                // Pages of their own, edge to edge, in a shorter phone.
                ClipContent(clip: clip).frame(height: 480, alignment: .top).clipped()
            } else {
                ClipContent(clip: clip)
                    .id(round)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(20)
                    .padding(.bottom, clip.place == .bottom ? 160 : 0)
            }
            heartbeat
            if !started { marker }
        }
        .foregroundStyle(theme.foreground)
        .ignoresSafeArea(clip == .conversation ? [] : .keyboard)
        .statusBarHidden()
        .persistentSystemOverlays(.hidden)
        .task {
            await hold(1.5)
            started = true
        }
    }

    /// The simulator only writes a frame down when something changes, and a frame late. A dot that never rests,
    /// above what the videos show, keeps it writing.
    private var heartbeat: some View {
        TimelineView(.animation) { context in
            Rectangle()
                .fill(Int(context.date.timeIntervalSinceReferenceDate * 30) % 2 == 0 ? Color.black : Color.white)
                .frame(width: 3, height: 3)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .padding(.leading, 60)
        .padding(.top, 20)
        .ignoresSafeArea()
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    /// Says where a clip starts in a long recording, and which one: its number, in six bars.
    private var marker: some View {
        let number = Clip.allCases.firstIndex(of: clip) ?? 63
        return ZStack {
            Color(red: 1, green: 0, blue: 1)
            HStack(spacing: 0) {
                ForEach(0..<6, id: \.self) { bit in
                    Rectangle().fill((number >> bit) & 1 == 1 ? Color.white : Color.black).frame(width: 40, height: 80)
                }
            }
        }
        .ignoresSafeArea()
    }
}

private func hold(_ seconds: Double) async {
    try? await Task.sleep(for: .seconds(seconds))
}

private struct ClipContent: View {
    let clip: Clip

    var body: some View {
        switch clip {
        case .button: ButtonClip()
        case .input: InputClip()
        case .toggle: ToggleClip()
        case .dialog: DialogClip()
        case .checkbox: CheckboxClip()
        case .switch: SwitchClip()
        case .slider: SliderClip()
        case .select: SelectClip()
        case .tabs: TabsClip()
        case .toast: ToastClip()
        case .textarea: TextareaClip()
        case .radio: RadioClip()
        case .otp: OTPClip()
        case .search: SearchClip()
        case .accordion: AccordionClip()
        case .progress: ProgressClip()
        case .avatar: AvatarPage()
        case .badge: BadgePage()
        case .alert: AlertClip()
        case .skeleton: SkeletonPage()
        case .calendar: CalendarClip()
        case .date: DateClip()
        case .carousel: CarouselClip()
        case .combobox: ComboboxClip()
        case .number: NumberClip()
        case .rating: RatingClip()
        case .steps: StepsClip()
        case .tags: TagsClip()
        case .zoom: ImageZoom(photo, label: "A sun over hills").frame(height: 240)
        case .message: MessageClip()
        case .prompt: PromptClip()
        case .attachment: AttachmentClip()
        case .shimmer: ShimmerPage()
        case .trace: TraceClip()
        case .copy: CopyClip()
        case .timeline: TimelineClip()
        case .reveal: RevealClip()
        case .questionnaire: QuestionnaireClip()
        case .cropper: CropperClip()
        case .confirm: ConfirmClip()
        case .code: CodeClip()
        case .mention: MentionClip()
        case .spinner: SpinnerClip()
        case .tabbar: TabBarClip()
        case .menu: MenuClip()
        case .hold: HoldClip()
        case .pull: PullClip()
        case .time: TimeClip()
        case .item: ItemClip()
        case .empty: EmptyClip()
        case .voice: VoiceClip()
        case .compare: CompareClip()
        case .stack: CardStack("What people say", items: Array(quotes.prefix(3))) { QuoteCard(quote: $0) }
        case .meter: MeterClip()
        case .marker: MarkerPage()
        case .color: ColorClip()
        case .activity: ActivityPage()
        case .conversation: EmptyView()
        }
    }
}

private struct ButtonClip: View {
    @State private var loading = false

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Flow(spacing: 12) {
                Button("Primary") {}.buttonStyle(.ily2a(.primary))
                Button("CTA") {}.buttonStyle(.ily2a(.cta))
                Button("Glass") {}.buttonStyle(.ily2a(.glass))
                Button("Ghost") {}.buttonStyle(.ily2a(.ghost))
            }
            Button("Send message") {
                loading = true
                Task {
                    await hold(2)
                    loading = false
                }
            }
            .buttonStyle(.ily2a(size: .lg))
            .ily2aLoading(loading)
        }
    }
}

private struct InputClip: View {
    @State private var name = ""
    @State private var email = "ily@"
    @State private var password = "kiss land 2013"

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Input("Name", text: $name, prompt: "Ada Lovelace")
            Input("Email", text: $email, error: email.contains(".") ? nil : "Enter a full email address.")
                .keyboardType(.emailAddress)
                .textInputAutocapitalization(.never)
            PasswordInput("Password", text: $password)
        }
    }
}

private struct ToggleClip: View {
    @State private var bold = true
    @State private var italic = false
    @State private var wraps = false
    @State private var alignment: String? = "left"

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            HStack(spacing: 12) {
                Toggle(isOn: $bold) { Label("Bold", systemImage: "bold").labelStyle(.iconOnly) }
                Toggle(isOn: $italic) { Label("Italic", systemImage: "italic").labelStyle(.iconOnly) }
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

private struct DialogClip: View {
    @State private var open = false
    @State private var name = "Portfolio"

    var body: some View {
        Button("Rename project") { open = true }
            .buttonStyle(.ily2a(.surface))
            .frame(maxWidth: .infinity)
            .dialog("Rename project", description: "Everyone on the team sees the new name.", isPresented: $open) {
                Input("Project name", text: $name)
            } footer: {
                Button("Cancel") { open = false }.buttonStyle(.ily2a(.surface))
                Button("Save") { open = false }.buttonStyle(.ily2a)
            }
    }
}

private struct CheckboxClip: View {
    private struct Topic: Identifiable {
        let id: String
        var isOn: Bool
    }

    @State private var topics = [Topic(id: "Replies", isOn: true), Topic(id: "Releases", isOn: false), Topic(id: "Tips", isOn: false)]

    var body: some View {
        CheckboxGroup("Email me about") {
            Toggle("Everything", sources: $topics, isOn: \.isOn)
            Group {
                Toggle("Replies", isOn: $topics[0].isOn)
                Toggle("Releases", isOn: $topics[1].isOn)
                Toggle("Tips", isOn: $topics[2].isOn)
            }
            .padding(.leading, 32)
        }
        .toggleStyle(.ily2aCheckbox)
    }
}

private struct SwitchClip: View {
    @State private var quiet = true
    @State private var digest = false

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Toggle(isOn: $quiet) {
                Text("Reduce the noise")
                Text("Only replies and mentions.")
            }
            Toggle("Weekly digest", isOn: $digest)
        }
        .toggleStyle(.ily2aSwitch)
    }
}

private struct SliderClip: View {
    @State private var volume = 40.0
    @State private var price = 40.0...120.0

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Ily2aSlider("Volume", value: $volume)
            Ily2aSlider("Price", range: $price, in: 0...200, step: 5, thumbLabels: ("Lowest price", "Highest price")) {
                $0.formatted(.currency(code: "EUR").precision(.fractionLength(0)))
            }
        }
    }
}

private struct SelectClip: View {
    @State private var role: String? = "Designer"

    var body: some View {
        Select("Role", selection: $role, options: ["Designer", "Engineer", "Design engineer"], description: "What you do most days.")
    }
}

private struct TabsClip: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var step = "design"

    var body: some View {
        Tabs("Process", selection: $step) {
            Text("Design").tag("design")
            Text("Build it").tag("build")
            Text("Ship").tag("ship")
        } panel: { step in
            Text(step == "design" ? "Draw it until it's obvious." : step == "build" ? "Then make it move like it should." : "Then let people break it.")
                .ily2aFont(16)
                .foregroundStyle(theme.mutedForeground)
        }
    }
}

private struct ToastClip: View {
    var body: some View {
        HStack(spacing: 12) {
            Button("Save") { toast("Changes saved", type: .success, duration: .seconds(4)) }
            Button("Archive") {
                toast("Message archived", duration: .seconds(4), action: ToastAction("Undo") {})
            }
            Button("Send") { toast("Couldn't send", description: "Check your connection, then try again.", type: .error, duration: .seconds(4)) }
        }
        .buttonStyle(.ily2a(.surface))
        .frame(maxWidth: .infinity)
    }
}

private struct TextareaClip: View {
    @State private var message = ""

    var body: some View {
        Textarea("Your message", text: $message, prompt: "What are you working on?")
            .autocorrectionDisabled()
    }
}

private struct RadioClip: View {
    @State private var reply: String? = "email"

    var body: some View {
        RadioGroup("Reply by", selection: $reply) {
            Radio("Email", value: "email", description: "Within a day.")
            Radio("Phone", value: "phone", description: "On weekdays, from 9 to 5.")
            Radio("Text", value: "text", description: "At any hour.")
        }
    }
}

private struct OTPClip: View {
    @State private var code = ""
    @State private var round = 0

    var body: some View {
        OTPInput("Login code", code: $code, onVerify: { code in
            try await Task.sleep(for: .seconds(1))
            return code == "123456"
        }, onVerified: {
            Task {
                await hold(1.5)
                code = ""
                round += 1
            }
        })
        .id(round)
    }
}

private struct SearchClip: View {
    @State private var query = ""

    var body: some View {
        SearchBar("Search components", text: $query)
    }
}

private struct AccordionClip: View {
    var body: some View {
        Accordion(open: "yours") {
            AccordionItem("Is the code mine?", id: "yours") { Text("Yes. It's copied into your app, and it's yours to change.") }
            AccordionItem("Will it match my app?") { Text("Yes. It follows your theme's colours and corners, and the reader's text size.") }
            AccordionItem("What about updates?") { Text("Add it again, and it asks before it writes over your changes.") }
        }
    }
}

private struct ProgressClip: View {
    @State private var done = 0.0

    var body: some View {
        VStack(alignment: .leading, spacing: 32) {
            ProgressView("Exporting video", value: done)
            HStack(spacing: 12) {
                Button("Add 25%") { done = min(1, done + 0.25) }
                Button("Finish") { done = 1 }
                Button("Reset") { done = 0 }
            }
            .buttonStyle(.ily2a(.surface))
        }
        .progressViewStyle(.ily2a)
    }
}

private struct AlertClip: View {
    @State private var shown = true

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Ily2aAlert("Changes saved", kind: .success)
            Ily2aAlert("Almost out of space", message: "2 GB left.", kind: .warning)
            if shown {
                Ily2aAlert("Couldn't save", message: "Check your connection, then try again.", kind: .error, onClose: {
                    withAnimation(Ily2aMotion.ease) { shown = false }
                    Task {
                        await hold(1.5)
                        withAnimation(Ily2aMotion.ease) { shown = true }
                    }
                })
            }
        }
    }
}

private struct CalendarClip: View {
    @State private var day: Date? = Days.on(11)

    var body: some View {
        Ily2aCalendar(selection: $day, isUnavailable: { Calendar.current.isDateInWeekend($0) })
    }
}

private struct DateClip: View {
    @State private var day: Date? = Days.on(1)

    var body: some View {
        DateField("Delivery day", selection: $day, presets: [DatePreset("June 1", value: Days.on(1)), DatePreset("June 15", value: Days.on(15))])
    }
}

private struct CarouselClip: View {
    @Environment(\.ily2aTheme) private var theme

    var body: some View {
        Carousel("Projects") {
            ForEach(["Portfolio", "Library", "Notes", "Radio"], id: \.self) { name in
                Text(name)
                    .ily2aFont(20, weight: .bold)
                    .frame(maxWidth: .infinity, minHeight: 180)
                    .background(theme.card, in: RoundedRectangle(cornerRadius: 12))
                    .overlay { RoundedRectangle(cornerRadius: 12).strokeBorder(theme.border) }
            }
        }
    }
}

private struct ComboboxClip: View {
    @State private var city: String?

    var body: some View {
        Combobox(
            "City", selection: $city, options: ["Amsterdam", "Berlin", "Casablanca", "Lisbon", "London", "Marrakesh", "Paris", "Tunis", "Vienna"],
            prompt: "Type to search"
        )
    }
}

private struct NumberClip: View {
    @State private var guests: Double? = 2

    var body: some View {
        NumberInput("Guests", value: $guests, in: 1...8, description: "Eight at most.")
    }
}

private struct RatingClip: View {
    @State private var stars = 3

    var body: some View {
        Rating("Your stay", value: $stars, size: .lg)
    }
}

private struct StepsClip: View {
    @State private var at = 0

    var body: some View {
        StepFlow("Set up your account", current: $at, titles: ["Name", "Plan", "Review"], onFinish: {}) { step in
            Text(step == 0 ? "First, tell us who you are." : step == 1 ? "The free plan is enough to start." : "All set. One last look.").ily2aFont(16)
        }
    }
}

private struct TagsClip: View {
    @State private var skills = ["SwiftUI", "Motion"]

    var body: some View {
        TagInput("Skills", tags: $skills, suggestions: ["Figma", "Metal", "Motion", "React", "SwiftUI"], description: "Return or a comma adds one.")
    }
}

// MARK: The chat set

private let reply = "A view is a value, so it's cheap to make again. SwiftUI compares the new one with the old, and only draws what changed."

private struct MessageClip: View {
    @State private var text = ""
    @State private var status = MessageStatus.thinking

    var body: some View {
        VStack(spacing: 32) {
            Message("What's a view in SwiftUI?", from: .user)
            Message(text, from: .assistant, status: status)
        }
        .task {
            while !Task.isCancelled {
                text = ""
                status = .thinking
                await hold(1.8)
                for word in reply.split(separator: " ") {
                    status = .writing
                    text += (text.isEmpty ? "" : " ") + word
                    await hold(0.06)
                }
                status = .done
                await hold(3)
            }
        }
    }
}

private struct ConversationClip: View {
    @State private var asked: String?
    @State private var text = ""
    @State private var status = MessageStatus.done

    var body: some View {
        Conversation(sent: asked == nil ? 0 : 1) {
            Message("Does it follow my theme?", from: .user)
            Message("Yes. It reads your colours, your corners, and the reader's text size.", from: .assistant)
            if let asked {
                Message(asked, from: .user)
                Message(text, from: .assistant, status: status)
            }
        }
        .safeAreaInset(edge: .bottom) {
            PromptInput(busy: status == .thinking || status == .writing, onStop: {}) { question, _ in
                asked = question
                text = ""
                status = .thinking
                Task {
                    await hold(1.5)
                    for word in reply.split(separator: " ") {
                        status = .writing
                        text += (text.isEmpty ? "" : " ") + word
                        await hold(0.06)
                    }
                    status = .done
                    await hold(3)
                    asked = nil
                }
            }
            .padding(.horizontal, 16)
            .padding(.bottom, 8)
        }
    }
}

private struct PromptClip: View {
    @State private var busy = false

    var body: some View {
        PromptInput("Ask about your project", busy: busy, accept: [.image], onStop: { busy = false }) { _, _ in busy = true }
    }
}

private struct AttachmentClip: View {
    @State private var progress = Attachment.Progress.sending(0)

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Attachment("Hills.png", size: 840_000, image: Image(uiImage: photo))
            Attachment("Recording.m4a", size: 12_000_000, progress: progress)
            Attachment("Backup.zip", progress: .failed("Too big."), onRetry: {})
        }
        .task {
            while !Task.isCancelled {
                progress = .sending(0)
                await hold(0.8)
                for part in 1...20 {
                    progress = .sending(Double(part) / 20)
                    await hold(0.14)
                }
                progress = .sent
                await hold(2)
            }
        }
    }
}

private struct TraceClip: View {
    @State private var at = 0
    @State private var round = 0

    var body: some View {
        Trace(at < 4 ? "Looking it up…" : "Looked in 3 places", running: at < 4) {
            TraceStep("Read the question", status: status(0))
            TraceStep("Search the docs", status: status(1), description: at > 1 ? "Found 4 pages." : nil)
            TraceStep("Open the best one", status: status(2))
            TraceStep("Write it down", status: status(3))
        }
        .id(round)
        .task {
            while !Task.isCancelled {
                for step in 0...4 {
                    at = step
                    await hold(1.4)
                }
                await hold(1.2)
                round += 1
            }
        }
    }

    private func status(_ step: Int) -> TraceStatus { step < at ? .done : step == at ? .running : .pending }
}

// MARK: The rest

private struct CopyClip: View {
    var body: some View {
        HStack(spacing: 12) {
            CopyButton("Copy the link", text: "https://ui.ily2a.net")
            CopyButton("Copy the address", text: "https://ui.ily2a.net", iconOnly: true)
        }
    }
}

private struct TimelineClip: View {
    @State private var at = 0

    var body: some View {
        EventTimeline("Project") {
            TimelineEvent("Design approved", time: "June 2", status: status(0)) { Text("With two small changes.") }
            TimelineEvent("Building", time: "Since June 9", status: status(1))
            TimelineEvent("Launch", time: "June 30", status: status(2))
        }
        .task {
            while !Task.isCancelled {
                for step in 0...3 {
                    at = step
                    await hold(1.5)
                }
            }
        }
    }

    private func status(_ step: Int) -> EventStatus { step < at ? .complete : step == at ? .current : .upcoming }
}

private struct RevealClip: View {
    @State private var times = 0

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            TextReveal("Light finds the words, one letter at a time.", lit: true).ily2aFont(32, weight: .bold)
            TextReveal("Then it waits for the next line.", delay: 1.2).ily2aFont(16)
        }
        .id(times)
        .task {
            while !Task.isCancelled {
                await hold(5)
                times += 1
            }
        }
    }
}

private struct QuestionnaireClip: View {
    @State private var round = 0

    var body: some View {
        Questionnaire([
            Question(id: "kind", title: "What are you building?", options: ["A portfolio", "A shop", "An app"]),
            Question(id: "needs", title: "What does it need?", description: "Pick as many as you like.", options: ["Dark mode", "Motion", "Forms"], multiple: true),
            Question(id: "when", title: "When does it launch?", options: ["This month", "This year"], optional: true),
        ]) { _ in
            Task {
                await hold(2.5)
                round += 1
            }
        }
        .id(round)
    }
}

private struct CropperClip: View {
    @State private var crop = ImageCrop()

    var body: some View {
        ImageCropper("Profile photo", image: photo, crop: $crop)
    }
}

private struct ConfirmClip: View {
    @State private var open = false

    var body: some View {
        Button("Delete project") { open = true }
            .buttonStyle(.ily2a(.destructive))
            .frame(maxWidth: .infinity)
            .alertDialog("Delete this project?", description: "Its files go too, and there's no way back.", isPresented: $open, confirm: "Delete it") {
                try await Task.sleep(for: .seconds(1.5))
            }
    }
}

private struct CodeClip: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            CodeBlock("struct Hello: View {\n    var body: some View {\n        Text(\"Hello\")\n    }\n}", title: "Hello.swift", lineNumbers: true)
            CodeBlock("npx shadcn add button\nnpx shadcn add input", prompt: "$")
        }
    }
}

private struct MentionClip: View {
    @State private var text = AttributedString()

    var body: some View {
        MentionInput(
            "Comment", text: $text,
            triggers: [
                MentionTrigger("@", options: [
                    MentionOption("Ada Lovelace", description: "Engineering"),
                    MentionOption("Grace Hopper", description: "Navy"),
                    MentionOption("Kofi Mensah", description: "Design"),
                ]),
            ],
            prompt: "Type @ for people"
        )
    }
}

private struct SpinnerClip: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var progress = 0.0
    @State private var done = false

    var body: some View {
        HStack(spacing: 32) {
            Spinner()
            Spinner(size: 32)
            Spinner(size: 48).foregroundStyle(theme.primary)
            Spinner(size: 48, progress: progress, done: done).foregroundStyle(theme.primary)
        }
        .frame(maxWidth: .infinity, minHeight: 120)
        .task {
            while !Task.isCancelled {
                await hold(0.8)
                for part in 1...4 {
                    progress = Double(part) * 0.22
                    await hold(0.5)
                }
                done = true
                await hold(2)
                progress = 0
                done = false
            }
        }
    }
}

private struct TabBarClip: View {
    @State private var place = Place.home
    @State private var query = ""

    var body: some View {
        FloatingTabBar("Main", selection: $place, items: [
            TabBarItem("Home", icon: homeIcon, value: .home),
            TabBarItem("Search", icon: searchIcon, value: .search),
            TabBarItem("Inbox", icon: .inbox, value: .inbox, badge: 3),
            TabBarItem("You", icon: youIcon, value: .you),
        ]) { place in
            switch place {
            case .home: rows(1..<9) { ("Note \($0)", "Written on a train.") }
            case .search: SearchBar("Search notes", text: $query).padding(20).frame(maxHeight: .infinity, alignment: .top)
            case .inbox: rows(1..<9) { ("Letter \($0)", "From a while ago.") }
            case .you: EmptyState("Nothing here yet", icon: youIcon) { Text("Your page fills up as you write.") }
            }
        }
    }

    private func rows(_ numbers: Range<Int>, _ words: @escaping (Int) -> (String, String)) -> some View {
        ScrollView {
            VStack(spacing: 4) {
                ForEach(numbers, id: \.self) { number in
                    ItemRow(LocalizedStringKey(words(number).0), description: LocalizedStringKey(words(number).1))
                }
            }
            .padding(.horizontal, 8)
        }
    }
}

private struct MenuClip: View {
    @State private var hidden = false

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            HStack {
                Text("Kiss Land.txt").ily2aFont(16)
                Spacer()
                DropdownMenu("File options") {
                    DropdownSubmenu("Move to", icon: archiveIcon) {
                        DropdownItem("Archive") {}
                        DropdownItem("Drafts") {}
                    }
                    DropdownItem("Pin", icon: pinIcon) {}
                    DropdownDivider()
                    DropdownToggle("Show hidden files", isOn: $hidden)
                    DropdownItem("Delete", icon: deleteIcon, role: .destructive) {}
                } trigger: {
                    Glyph.more.icon(20)
                }
                .buttonStyle(.ily2a(.glass, size: .icon))
            }
            ItemRow("Hold this row", description: "It opens its own menu.", variant: .glass)
                .dropdownMenu("Row options") {
                    DropdownItem("Pin", icon: pinIcon) {}
                    DropdownItem("Move", icon: archiveIcon) {}
                }
        }
    }
}

private struct HoldClip: View {
    var body: some View {
        Flow(spacing: 12) {
            HoldButton("Hold to delete") {}
            HoldButton("Hold to pay", tone: .primary) {}
        }
    }
}

private struct PullClip: View {
    @State private var letters = Array(1..<9)

    var body: some View {
        ScrollView {
            VStack(spacing: 4) {
                ForEach(letters, id: \.self) { letter in
                    ItemRow(letter == 0 ? "A new letter" : "Letter \(letter)", description: letter == 0 ? "From just now." : "From a while ago.")
                        .transition(.opacity)
                }
            }
            .padding(.horizontal, 8)
        }
        .pullToRefresh {
            await hold(1.8)
            withAnimation(Ily2aMotion.ease) { letters.insert(0, at: 0) }
            Task {
                await hold(3)
                withAnimation(Ily2aMotion.ease) { letters.removeAll { $0 == 0 } }
            }
        }
    }
}

private struct TimeClip: View {
    @State private var time: ClockTime? = ClockTime(9)

    var body: some View {
        TimeField("Starts at", selection: $time, step: 15, presets: [("Morning", ClockTime(9)), ("Noon", ClockTime(12))])
    }
}

private struct ItemClip: View {
    @State private var pinned = false

    var body: some View {
        ItemGroup("Inbox") {
            row("Ada Lovelace", "The notes are ready.") { EmptyView() }
            row("Grace Hopper", "Found the bug.") { if pinned { Badge("Pinned") } }
            row("Alan Turing", "Can we talk?") { EmptyView() }
        }
    }

    private func row(_ name: LocalizedStringKey, _ text: LocalizedStringKey, @ViewBuilder end: () -> some View) -> some View {
        ItemRow(name, description: text) { Avatar(name == "Ada Lovelace" ? "Ada Lovelace" : name == "Grace Hopper" ? "Grace Hopper" : "Alan Turing") } end: { end() }
            .onPress {}
            .swipeable(
                leading: [ItemAction("Pin", icon: pinIcon, tone: .primary) { withAnimation(Ily2aMotion.ease) { pinned.toggle() } }],
                trailing: [ItemAction("Delete", icon: deleteIcon, tone: .destructive) {}, ItemAction("Archive", icon: archiveIcon) {}]
            )
    }
}

private struct EmptyClip: View {
    var body: some View {
        EmptyState("No messages yet", icon: .inbox) {
            Text("When someone writes to you, it lands here.")
        } action: {
            Button("Write one") {}.buttonStyle(.ily2a)
        }
    }
}

private struct VoiceClip: View {
    @State private var note = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            VoiceInput(text: $note, source: scriptedVoice)
            Text(verbatim: note.isEmpty ? " " : note).ily2aFont(16).opacity(note.isEmpty ? 0 : 1)
        }
        .animation(Ily2aMotion.ease, value: note)
        .task(id: note) {
            guard !note.isEmpty else { return }
            await hold(2.5)
            note = ""
        }
    }
}

private struct CompareClip: View {
    var body: some View {
        Compare("A sun over hills, in grey and in colour") {
            Image(uiImage: photo).resizable().scaledToFit().saturation(0).contrast(0.8)
        } after: {
            Image(uiImage: photo).resizable().scaledToFit()
        }
    }
}

private struct MeterClip: View {
    @State private var used = 0.62

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Meter("Storage", value: used, high: 0.9)
            Flow(spacing: 12) {
                Button("Add a film") { used = min(1, used + 0.15) }
                Button("Empty the bin") { used = 0.62 }
            }
            .buttonStyle(.ily2a(.glass))
        }
    }
}

private struct ColorClip: View {
    @State private var brand = Color(red: 0.698, green: 0.678, blue: 0.780)

    var body: some View {
        Ily2aColorPicker("Brand color", selection: $brand, presets: [
            ColorPreset("Amethyst", Color(red: 0.698, green: 0.678, blue: 0.780)), ColorPreset("Rose", Color(red: 1, green: 0.133, blue: 0.267)),
            ColorPreset("Moss", Color(red: 77 / 255, green: 128 / 255, blue: 77 / 255)), ColorPreset("Sky", Color(red: 0.4, green: 0.7, blue: 0.9)),
        ])
    }
}
