import QuartzCore
import SwiftUI

// Temporary: what the docs videos record. `-clip popover` shows one on its own, after a magenta screen that marks its start.

struct ThreeClipStage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var started = false
    @State private var round = 0
    let clip: String

    /// What opens over the screen starts from the middle.
    private var place: Alignment { ["dialog", "confirm", "zoom"].contains(clip) ? .center : .top }

    var body: some View {
        ZStack(alignment: place) {
            // A tap on nothing puts the files in.
            theme.background.ignoresSafeArea().onTapGesture { round += 1 }
            Group {
                switch clip {
                case "popover": PopoverScene()
                case "upload": UploadScene(round: round)
                case "chart": ChartScene()
                case "menu": MenuScene()
                case "date": DateScene()
                case "time": TimeScene()
                case "select": SelectScene()
                case "dialog": DialogScene()
                case "confirm": ConfirmScene()
                case "starts": StartScene()
                default: ImageZoom(photo, label: "A sun over hills").frame(height: 240)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(20)
            heartbeat
            if !started { Color(red: 1, green: 0, blue: 1).ignoresSafeArea() }
        }
        .foregroundStyle(theme.foreground)
        .ignoresSafeArea(.keyboard)
        .statusBarHidden()
        .persistentSystemOverlays(.hidden)
        .task {
            try? await Task.sleep(for: .seconds(1.5))
            started = true
        }
    }

    /// The simulator only writes a frame down when something changes. A dot that never rests, above what the videos show, keeps it writing.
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
}

private struct PopoverScene: View {
    @State private var email = ""
    @State private var replies = true
    @State private var releases = false

    var body: some View {
        HStack {
            Popover("Invite somebody", description: "They get a link by email.") {
                Input("Email", text: $email).keyboardType(.emailAddress).textInputAutocapitalization(.never).autocorrectionDisabled()
                PopoverClose("Send it") { email = "" }.buttonStyle(.ily2a)
            } trigger: {
                Text("Invite")
            }
            .buttonStyle(.ily2a(.glass))
            Spacer()
            Popover("Notify me about", showsTitle: false, width: 224) {
                Toggle("Replies", isOn: $replies).toggleStyle(.ily2aSwitch)
                Toggle("Releases", isOn: $releases).toggleStyle(.ily2aSwitch)
            } trigger: {
                Glyph.more.icon(20)
            }
            .buttonStyle(.ily2a(.glass, size: .icon))
            .accessibilityLabel("Notify me about")
        }
    }
}

private struct UploadScene: View {
    private struct Lost: Error {}

    @State private var files: [URL] = []
    @State private var tries = 0
    let round: Int

    var body: some View {
        FileUpload("Attachments", accept: [.image, .pdf], description: "PDF or a picture, up to 5 MB.", maxFiles: 4, maxSize: 5_000_000, files: $files) { file, report in
            let picture = file.pathExtension == "png"
            if picture { tries += 1 }
            let fails = picture && tries == 1
            for part in 1...20 {
                try await Task.sleep(for: .milliseconds(picture ? 130 : 90))
                report(Double(part) / 20)
                if fails, part == 11 { throw Lost() }
            }
        }
        .onChange(of: round) { files = [Self.write("Kiss Land.pdf", 2_400_000), Self.write("Hills.png", 840_000)] }
    }

    private static func write(_ name: String, _ size: Int) -> URL {
        let file = FileManager.default.temporaryDirectory.appending(path: name)
        try? Data(count: size).write(to: file)
        return file
    }
}

private struct ChartScene: View {
    var body: some View {
        VStack(spacing: 40) {
            Ily2aChart(
                "Visits by month", labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
                series: [
                    ChartSeries("Desktop", values: [1240, 1580, 1420, 1910, 2230, 2050]),
                    ChartSeries("Mobile", values: [860, 1120, 1390, 1310, 1720, 2160]),
                ], height: 256
            )
            Ily2aChart(
                "Visits by source", .donut, labels: ["Search", "Direct", "Social", "Email", "Referral"],
                series: [ChartSeries("Visits", values: [4820, 2960, 1740, 1080, 640])], height: 256
            )
        }
    }
}

private struct MenuScene: View {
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

private struct DateScene: View {
    @State private var day: Date? = Days.on(1)

    var body: some View {
        DateField("Delivery day", selection: $day, presets: [DatePreset("June 1", value: Days.on(1)), DatePreset("June 15", value: Days.on(15))])
    }
}

private struct TimeScene: View {
    @State private var time: ClockTime? = ClockTime(9)

    var body: some View {
        TimeField("Starts at", selection: $time, step: 15, presets: [("Morning", ClockTime(9)), ("Noon", ClockTime(12))])
    }
}

private struct SelectScene: View {
    @State private var role: String? = "Designer"

    var body: some View {
        Select("Role", selection: $role, options: ["Designer", "Engineer", "Design engineer"], description: "What you do most days.")
    }
}

private struct DialogScene: View {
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

private struct ConfirmScene: View {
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

/// Not for the docs: which way of starting shows an opening whole. Squares on one cover, each started its own way.
private struct StartScene: View {
    @State private var covered = false

    var body: some View {
        Button("Open") { cover(true) }
            .buttonStyle(.ily2a)
            .fullScreenCover(isPresented: $covered) { Starts { cover(false) }.presentationBackground(.clear) }
    }

    private func cover(_ on: Bool) {
        var transaction = Transaction()
        transaction.disablesAnimations = true
        withTransaction(transaction) { covered = on }
    }
}

private struct Starts: View {
    @State private var plain = false
    @State private var waited = false
    @State private var task = false
    @State private var oneTick = false
    @State private var twoTicks = false
    let close: () -> Void

    var body: some View {
        HStack(spacing: 10) {
            // Always there: it shows when the cover is drawn.
            square(true)
            square(plain)
            square(waited)
            square(task)
            square(oneTick)
            square(twoTicks)
        }
        .padding(.leading, 20)
        .padding(.top, 200)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .ignoresSafeArea()
        .contentShape(Rectangle())
        .onTapGesture(perform: close)
        .onAppear {
            withAnimation(Ily2aMotion.ease) { plain = true }
            withAnimation(Ily2aMotion.ease.delay(0.05)) { waited = true }
        }
        .task { withAnimation(Ily2aMotion.ease) { task = true } }
        .task {
            await Ticks.wait(1)
            withAnimation(Ily2aMotion.ease) { oneTick = true }
        }
        .task {
            await Ticks.wait(2)
            withAnimation(Ily2aMotion.ease) { twoTicks = true }
        }
    }

    private func square(_ shown: Bool) -> some View { Color.white.frame(width: 40, height: 40).opacity(shown ? 1 : 0) }
}

/// Waits for the screen to be drawn so many times.
@MainActor
private final class Ticks: NSObject {
    private var left: Int
    private var done: CheckedContinuation<Void, Never>?

    private init(_ count: Int) { left = count }

    static func wait(_ count: Int) async {
        let ticks = Ticks(count)
        await withCheckedContinuation { done in
            ticks.done = done
            CADisplayLink(target: ticks, selector: #selector(tick)).add(to: .main, forMode: .common)
        }
    }

    @objc private func tick(_ link: CADisplayLink) {
        left -= 1
        guard left <= 0 else { return }
        link.invalidate()
        done?.resume()
        done = nil
    }
}
