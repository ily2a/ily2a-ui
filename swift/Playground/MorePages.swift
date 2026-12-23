import SwiftUI

/// The pages of the components that came after the first eighteen.
struct MorePage: View {
    let page: Page

    var body: some View {
        switch page {
        case .avatar: AvatarPage()
        case .badge: BadgePage()
        case .alert: AlertPage()
        case .skeleton: SkeletonPage()
        case .calendar: CalendarPage()
        case .date: DatePage()
        case .carousel: CarouselPage()
        case .combobox: ComboboxPage()
        case .number: NumberPage()
        case .rating: RatingPage()
        case .steps: StepsPage()
        case .tags: TagsPage()
        case .zoom: ZoomPage()
        case .message: MessagePage()
        case .prompt: PromptPage()
        case .attachment: AttachmentPage()
        case .shimmer: ShimmerPage()
        case .trace: TracePage()
        case .copy: CopyPage()
        case .timeline: TimelinePage()
        case .reveal: RevealPage()
        case .questionnaire: QuestionnairePage()
        case .cropper: CropperPage()
        case .confirm: ConfirmPage()
        case .code: CodePage()
        case .mention: MentionPage()
        case .sortable: SortablePage()
        default: EmptyView()
        }
    }
}

/// A picture to try things on: a sun over hills, drawn here so no file is needed.
@MainActor let photo: UIImage = {
    let size = CGSize(width: 1200, height: 800)
    let format = UIGraphicsImageRendererFormat()
    format.scale = 1
    return UIGraphicsImageRenderer(size: size, format: format).image { drawing in
        let context = drawing.cgContext
        let sky = [UIColor(red: 0.18, green: 0.16, blue: 0.22, alpha: 1).cgColor, UIColor(red: 0.70, green: 0.68, blue: 0.78, alpha: 1).cgColor]
        if let gradient = CGGradient(colorsSpace: nil, colors: sky as CFArray, locations: [0, 1]) {
            context.drawLinearGradient(gradient, start: .zero, end: CGPoint(x: 0, y: 700), options: .drawsAfterEndLocation)
        }
        UIColor(red: 0.96, green: 0.96, blue: 0.98, alpha: 1).setFill()
        context.fillEllipse(in: CGRect(x: 700, y: 220, width: 200, height: 200))
        for (index, shade) in [0.36, 0.24, 0.12].enumerated() {
            UIColor(red: shade, green: shade * 0.9, blue: shade * 1.2, alpha: 1).setFill()
            let hills = UIBezierPath()
            let base = 520 + CGFloat(index) * 90
            hills.move(to: CGPoint(x: 0, y: 800))
            for x in stride(from: CGFloat(0), through: 1200, by: 20) {
                hills.addLine(to: CGPoint(x: x, y: base + sin(x / (110 + CGFloat(index) * 40) + CGFloat(index) * 2) * 50))
            }
            hills.addLine(to: CGPoint(x: 1200, y: 800))
            hills.fill()
        }
    }
}()

struct AvatarPage: View {
    @State private var following = 1.0

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Row {
                Avatar("Ada Lovelace", size: .sm)
                Avatar("Grace Hopper")
                Avatar("Margaret Hamilton", image: Image(uiImage: photo), size: .lg)
            }
            AvatarGroup("Who's here", max: 3) {
                Avatar("Ada Lovelace")
                Avatar("Grace Hopper")
                Avatar("Margaret Hamilton", image: Image(uiImage: photo))
                Avatar("Katherine Johnson")
                Avatar("Radia Perlman")
            }
        }
    }
}

struct BadgePage: View {
    var body: some View {
        Flow(spacing: 12) {
            Badge("Draft")
            Badge("New", variant: .primary)
            Badge("Beta", variant: .glass)
            Badge("Failed", variant: .destructive)
            Badge("Away", dot: .still)
            Badge("Live", dot: .live)
        }
    }
}

struct AlertPage: View {
    @State private var shown = true
    @State private var retried = false

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Ily2aAlert("A new version is ready", message: "It installs the next time you open the app.")
            Ily2aAlert("Changes saved", kind: .success)
            Ily2aAlert("Almost out of space", message: "2 GB left.", kind: .warning)
            if shown {
                Ily2aAlert("Couldn't save", message: "Check your connection, then try again.", kind: .error) {
                    withAnimation(Ily2aMotion.ease) { shown = false }
                } action: {
                    Button("Try again") { retried = true }.buttonStyle(.ily2a(.surface, size: .sm))
                }
            }
            if retried { Text("Trying again.").ily2aFont(14) }
        }
    }
}

struct SkeletonPage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var loaded = false

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            HStack(alignment: .top, spacing: 12) {
                if loaded {
                    Avatar("Ada Lovelace")
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Ada Lovelace").ily2aFont(16, weight: .medium)
                        Text("Wrote the first program, for a machine that was never built.").ily2aFont(14).foregroundStyle(theme.mutedForeground)
                    }
                } else {
                    Skeleton(radius: 20).frame(width: 40, height: 40)
                    SkeletonText()
                }
            }
            Button(loaded ? "Load again" : "Load it") { withAnimation(Ily2aMotion.ease) { loaded.toggle() } }.buttonStyle(.ily2a(.surface))
        }
    }
}

/// Fixed days, so the pages look the same on any day.
enum Days {
    static func on(_ day: Int, _ month: Int = 6) -> Date { Calendar.current.date(from: DateComponents(year: 2026, month: month, day: day)) ?? .now }
}

struct CalendarPage: View {
    @State private var day: Date? = Days.on(11)
    @State private var stay: ClosedRange<Date>? = Days.on(9)...Days.on(16)

    var body: some View {
        VStack(alignment: .leading, spacing: 32) {
            Ily2aCalendar(selection: $day, isUnavailable: { Calendar.current.isDateInWeekend($0) })
            Ily2aCalendar(range: $stay)
        }
    }
}

struct DatePage: View {
    @State private var birthday: Date?
    @State private var stay: ClosedRange<Date>? = Days.on(9)...Days.on(16)
    @State private var due: Date?

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            DateField("Delivery day", selection: $birthday, presets: [DatePreset("June 1", value: Days.on(1)), DatePreset("June 15", value: Days.on(15))], prompt: "Pick a day")
            DateField("Your stay", range: $stay, description: "Two nights at least.")
            DateField("Due date", selection: $due, error: due == nil ? "Pick a date." : nil)
            DateField("Closed", selection: .constant(nil)).disabled(true)
        }
    }
}

struct CarouselPage: View {
    @Environment(\.ily2aTheme) private var theme

    var body: some View {
        VStack(alignment: .leading, spacing: 40) {
            Carousel("Projects") {
                ForEach(["Portfolio", "Library", "Notes", "Radio"], id: \.self) { slide($0) }
            }
            Carousel("Photos, on their own", autoplay: .seconds(3)) {
                ForEach(["Morning", "Noon", "Night"], id: \.self) { slide($0) }
            }
        }
    }

    private func slide(_ name: String) -> some View {
        Text(name)
            .ily2aFont(20, weight: .bold)
            .frame(maxWidth: .infinity, minHeight: 180)
            .background(theme.card, in: RoundedRectangle(cornerRadius: 12))
            .overlay { RoundedRectangle(cornerRadius: 12).strokeBorder(theme.border) }
    }
}

struct ComboboxPage: View {
    private let cities = ["Amsterdam", "Berlin", "Casablanca", "Lisbon", "London", "Marrakesh", "Paris", "Tunis", "Vienna"]
    @State private var city: String?
    @State private var home: String? = "Tunis"

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Combobox("City", selection: $city, options: cities, prompt: "Type to search", description: "Where you'd like to work.")
            Combobox("Home", selection: $home, options: cities)
            Combobox("Closed", selection: .constant(nil), options: cities).disabled(true)
        }
    }
}

struct NumberPage: View {
    @State private var guests: Double? = 2
    @State private var price: Double? = 19.5
    @State private var seats: Double?

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            NumberInput("Guests", value: $guests, in: 1...8, description: "Eight at most.")
            NumberInput("Price", value: $price, in: 0...1000, step: 0.5, fraction: 2)
            NumberInput("Seats", value: $seats, error: seats == nil ? "Say how many." : nil)
            NumberInput("Closed", value: .constant(3)).disabled(true)
        }
    }
}

struct RatingPage: View {
    @State private var stars = 3
    @State private var small = 0

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Rating("Your stay", value: $stars, description: "Tap a star, or slide across them.")
            Rating("Breakfast", value: $small, size: .sm, error: small == 0 ? "Pick a star." : nil)
            Rating("Everyone's score", score: 4.3)
        }
    }
}

struct StepsPage: View {
    @State private var at = 0
    @State private var name = ""
    @State private var done = false

    var body: some View {
        VStack(alignment: .leading, spacing: 40) {
            Steps {
                Step("Add the registry", status: .complete) { Text("One line in your project.") }
                Step("Install a component", status: .current) { Text("It's copied into your app.") }
                Step("Make it yours", status: .upcoming)
            }
            StepFlow("Set up your account", current: $at, titles: ["Name", "Plan", "Review"], canGoOn: at > 0 || !name.isEmpty, onFinish: { done = true }) { step in
                switch step {
                case 0: Input("Your name", text: $name)
                case 1: Text("The free plan is enough to start.").ily2aFont(16)
                default: Text("All set, \(name).").ily2aFont(16)
                }
            }
            if done { Text("Your account is ready.").ily2aFont(16) }
        }
    }
}

struct TagsPage: View {
    @State private var skills = ["SwiftUI", "Motion"]
    @State private var people: [String] = []

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            TagInput("Skills", tags: $skills, suggestions: ["Figma", "Metal", "Motion", "React", "SwiftUI"], description: "Return or a comma adds one.")
            TagInput("Invite", tags: $people, prompt: "name@mail.com") { $0.contains("@") ? nil : "That's not an email address." }
            TagInput("Closed", tags: .constant(["One"])).disabled(true)
        }
    }
}

struct ZoomPage: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            ImageZoom(photo, label: "A sun over hills", caption: "Drawn for this page.").frame(height: 220)
            ImageZoom(photo, label: "The same hills, small").frame(width: 96, height: 96)
        }
    }
}

// MARK: The chat set

private let answer = "A SwiftUI view is a **value**, so it's cheap to make again. The system compares the new one with the old, and only draws what changed. That's why you keep state in `@State`, outside the view itself."

struct ConversationPage: View {
    @State private var asked: [String] = []
    @State private var status = MessageStatus.done
    @State private var text = ""
    @State private var work: Task<Void, Never>?

    var body: some View {
        Conversation(sent: asked.count) {
            Message("What's a view in SwiftUI?", from: .user)
            Message(answer, from: .assistant, markdown: true) {
                Trace("Looked in 2 places") {
                    TraceStep("Read the docs")
                    TraceStep("Checked an example", description: "The one in your project.")
                }
            } actions: {
                CopyButton("Copy the answer", text: answer, iconOnly: true)
            }
            ForEach(asked.indices, id: \.self) { index in
                Message(asked[index], from: .user)
                let last = index == asked.count - 1
                Message(last ? text : answer, from: .assistant, markdown: true, status: last ? status : .done, onRetry: { reply() })
            }
        }
        .safeAreaInset(edge: .bottom) {
            PromptInput(busy: status == .thinking || status == .writing, accept: [.image, .pdf], onStop: stop) { question, _ in
                asked.append(question)
                reply()
            }
            .padding(.horizontal, 16)
            .padding(.bottom, 8)
        }
    }

    private func reply() {
        text = ""
        status = .thinking
        work = Task {
            try? await Task.sleep(for: .seconds(1.2 * pace))
            for part in answer.split(separator: " ", omittingEmptySubsequences: false) {
                guard !Task.isCancelled else { return }
                status = .writing
                text += (text.isEmpty ? "" : " ") + part
                try? await Task.sleep(for: .seconds(0.04 * pace))
            }
            if !Task.isCancelled { status = .done }
        }
    }

    private func stop() {
        work?.cancel()
        status = .stopped
    }
}

struct MessagePage: View {
    var body: some View {
        VStack(spacing: 32) {
            Message("Does it follow my theme?", from: .user)
            Message("Yes. It reads your colours, your corners, and the reader's text size.", from: .assistant)
            Message("And without a connection?", from: .user)
            Message("", from: .assistant, status: .failed("The connection dropped."), onRetry: {})
            Message("", from: .assistant, status: .thinking)
        }
    }
}

struct PromptPage: View {
    @State private var sent = ""
    @State private var busy = false

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            PromptInput("Ask about your project", busy: busy, accept: [.image], onStop: { busy = false }) { text, _ in
                sent = text
                busy = true
            }
            if !sent.isEmpty { Text("You asked: \(sent)").ily2aFont(14) }
            PromptInput { _, _ in }.disabled(true)
        }
    }
}

struct AttachmentPage: View {
    @State private var progress = Attachment.Progress.sending(0.4)
    @State private var gone = false

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Attachment("Quarterly report with a long name.pdf", size: 2_400_000)
            Attachment("Hills.png", size: 840_000, image: Image(uiImage: photo))
            Attachment("Recording.m4a", size: 12_000_000, progress: progress)
            Attachment("Backup.zip", progress: .failed("Too big."), onRetry: {})
            if !gone { Attachment("Notes.txt", size: 1_200) { gone = true } }
            Button("Finish sending") { progress = .sent }.buttonStyle(.ily2a(.surface))
        }
    }
}

struct ShimmerPage: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Drafting a reply…").ily2aFont(20, weight: .medium).shimmer()
            Text("Reading 12 files").ily2aFont(14).shimmer()
        }
    }
}

struct TracePage: View {
    @State private var at = 1

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Trace(at < 4 ? "Looking it up…" : "Looked in 3 places", running: at < 4) {
                TraceStep("Read the question", status: status(0))
                TraceStep("Search the docs", status: status(1), description: at > 1 ? "Found 4 pages." : nil)
                TraceStep("Open the best one", status: status(2)) { Text("swiftui/view, the part on identity.") }
                TraceStep("Write it down", status: status(3))
            }
            Button("Next step") { at += 1 }.buttonStyle(.ily2a(.surface)).disabled(at > 3)
            Trace("Tried 2 things") {
                TraceStep("Asked the server", status: .failed, description: "It didn't answer.")
                TraceStep("Used the saved copy")
            }
        }
    }

    private func status(_ step: Int) -> TraceStatus { step < at ? .done : step == at ? .running : .pending }
}

struct CopyPage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var copies = 0

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            CopyButton("Copy the command", text: "npx shadcn add button") { copies += 1 }
            CopyButton("Copy the link", text: "https://ui.ily2a.net", iconOnly: true)
            Text(copies == 0 ? "Nothing copied yet." : copies == 1 ? "Copied once." : "Copied \(copies) times.").ily2aFont(14).foregroundStyle(theme.mutedForeground)
        }
    }
}

struct TimelinePage: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 40) {
            EventTimeline("Project") {
                TimelineEvent("Design approved", time: "June 2", status: .complete) { Text("With two small changes.") }
                TimelineEvent("Building", time: "Since June 9", status: .current)
                TimelineEvent("Launch", time: "June 30", status: .upcoming)
            }
            EventTimeline("Activity") {
                TimelineEvent("Ada added a file", time: "2 hours ago", glyph: .plus)
                TimelineEvent("Grace finished the review", time: "Yesterday", glyph: .tick) { Text("No comments left.") }
            }
        }
    }
}

struct RevealPage: View {
    @State private var times = 0

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            TextReveal("Light finds the words, one letter at a time.", lit: true).ily2aFont(32, weight: .bold).id(times)
            TextReveal("Then it waits for the next line.", delay: 1.2).ily2aFont(16).id(times)
            Button("Play again") { times += 1 }.buttonStyle(.ily2a(.surface))
        }
    }
}

struct QuestionnairePage: View {
    private let questions = [
        Question(id: "kind", title: "What are you building?", options: ["A portfolio", "A shop", "An app"], other: "Something else"),
        Question(id: "needs", title: "What does it need?", description: "Pick as many as you like.", options: ["Dark mode", "Motion", "Forms"], multiple: true),
        Question(id: "when", title: "When does it launch?", options: ["This month", "This year"], optional: true),
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Questionnaire(questions) { _ in }
            Questionnaire([questions[0]], answers: ["kind": ["A shop"]]) { _ in }
        }
    }
}

struct CropperPage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var crop = ImageCrop()
    @State private var saved: UIImage?

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            ImageCropper("Profile photo", image: photo, crop: $crop)
            Button("Save photo") { saved = ImageCropper.crop(photo, crop) }.buttonStyle(.ily2a)
            if let saved {
                Image(uiImage: saved).resizable().frame(width: 120, height: 120).clipShape(Circle())
                    .accessibilityLabel(Text("The saved photo"))
            }
        }
    }
}

struct ConfirmPage: View {
    private struct Offline: Error {}
    @State private var open = false
    @State private var tries = 0
    @State private var deleted = false

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Button("Delete project") { open = true }.buttonStyle(.ily2a(.destructive))
            Text(deleted ? "The project is gone." : "The first try fails, the second works.").ily2aFont(14)
        }
        .alertDialog("Delete this project?", description: "Its files go too, and there's no way back.", isPresented: $open, confirm: "Delete it") {
            try await Task.sleep(for: .seconds(1))
            tries += 1
            if tries == 1 { throw Offline() }
            deleted = true
        }
    }
}

struct CodePage: View {
    private let swift = "struct Hello: View {\n    var body: some View {\n        Text(\"Hello, and thank you for reading this long line\")\n    }\n}"

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            CodeBlock(swift, title: "Hello.swift", lineNumbers: true)
            CodeBlock("npx shadcn add button\nnpx shadcn add input", prompt: "$")
            CodeBlock((1...20).map { "Line \($0)" }.joined(separator: "\n"), title: "Output", wrap: true, maxLines: 4)
        }
    }
}

struct MentionPage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var text = AttributedString()

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            MentionInput(
                "Comment", text: $text,
                triggers: [
                    MentionTrigger("@", options: [
                        MentionOption("Ada Lovelace", description: "Engineering"),
                        MentionOption("Grace Hopper", description: "Navy"),
                        MentionOption("Kofi Mensah", description: "Design"),
                    ]),
                    MentionTrigger("/", options: [MentionOption("assign"), MentionOption("close")]),
                ],
                prompt: "Type @ for people", description: "And / for commands."
            )
            Text(text.mentions.isEmpty ? "Nobody named yet." : "Named: \(text.mentions.map(\.label).joined(separator: ", "))")
                .ily2aFont(14).foregroundStyle(theme.mutedForeground)
        }
    }
}

struct SortablePage: View {
    private struct Track: Identifiable {
        let id: String
        let length: String
    }

    @Environment(\.ily2aTheme) private var theme
    @State private var tracks = [
        Track(id: "Kiss Land", length: "7:35"), Track(id: "Adaptation", length: "4:44"), Track(id: "Belong to the World", length: "5:07"),
        Track(id: "Wanderlust", length: "5:07"), Track(id: "Tears in the Rain", length: "7:26"),
    ]
    @State private var all = (1...30).map { Track(id: "Track \($0)", length: "3:\(9 + $0)") }
    @State private var locked = [Track(id: "Side A", length: "18:20"), Track(id: "Side B", length: "17:04")]

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            SortableList("Up next", items: $tracks) { line($0) }
            Text("Order: \(tracks.map(\.id).joined(separator: ", "))").ily2aFont(14).foregroundStyle(theme.mutedForeground)
            SortableList("Locked", items: $locked) { line($0) }.disabled(true)
            // Longer than the screen: dragged to its edge, a row takes the page along.
            SortableList("All tracks", items: $all) { line($0) }
        }
    }

    private func line(_ track: Track) -> some View {
        HStack(spacing: 12) {
            Text(track.id).frame(maxWidth: .infinity, alignment: .leading)
            Text(track.length).monospacedDigit().foregroundStyle(theme.mutedForeground)
        }
    }
}
