import SwiftUI

/// One message in a staff thread.
struct StaffMessage: Identifiable {
    let id = UUID()
    let fromSalon: Bool
    let text: String
    let time: String
    /// True for something typed here, which goes nowhere.
    var practice = false
}

/// One customer's messages.
struct StaffMessageThread: Identifiable {
    let id = UUID()
    let name: String
    let dog: String
    let channel: String
    var unread: Bool
    var messages: [StaffMessage]
}

/// The staff Messages page. With room, who has written takes a third of the width and the
/// chosen conversation the rest; on the narrow folded screen it is one and then the other.
///
/// It reads nothing and sends nothing. The threads are whatever it is given, and a reply is
/// only added to the screen. Connecting it to the salon's inbox is separate work, which has
/// to follow `docs/app-inbox.md` and the channel rules.
struct StaffMessagesView: View {
    @State private var threads: [StaffMessageThread]
    @State private var openID: UUID?
    @State private var draft = ""
    @FocusState private var writing: Bool
    @Environment(\.openStaffTab) private var openStaffTab

    init(threads: [StaffMessageThread]) {
        _threads = State(initialValue: threads)
    }

    private var openThread: StaffMessageThread? { threads.first { $0.id == openID } }

    var body: some View {
        GeometryReader { space in
            // The keyboard takes height away as an inset; the posture is judged without it,
            // or the page would be rebuilt, and lose the cursor, as the keyboard opened.
            let whole = CGSize(
                width: space.size.width,
                height: space.size.height + space.safeAreaInsets.top + space.safeAreaInsets.bottom)
            let folded = CameraFrame.fits(whole, trailingInset: space.safeAreaInsets.trailing)
            // With the clock and battery down the right, Send goes in the same strip.
            let strip = space.safeAreaInsets.trailing >= 56
            Group {
                if folded {
                    foldedPage(width: space.size.width + space.safeAreaInsets.trailing)
                } else {
                    openPage(strip: strip)
                }
            }
            .overlay {
                if strip, openThread != nil {
                    stripSend(under: folded ? CameraFrame.batteryCentre : CameraFrame.openBatteryCentre)
                        .ignoresSafeArea()
                }
            }
            .statusBarHidden(folded)
            .toolbar(folded ? .hidden : .automatic, for: .tabBar)
        }
        .background(AppColor.surface.ignoresSafeArea())
        // The chat on show has been seen.
        .onAppear { if let openID { markRead(openID) } }
    }

    // MARK: Folded

    private func foldedPage(width: CGFloat) -> some View {
        // The column stops a short space before the clock.
        let column = width - CameraFrame.inset - CameraFrame.clockWidth / 2 - CameraFrame.gap * 2
        let titleWidth = SalonBanner.dogEdge(camera: width - CameraFrame.inset) - CameraFrame.gap * 2
        return VStack(spacing: CameraFrame.gap) {
            heading
                .frame(width: titleWidth, height: 30, alignment: .leading)
                .frame(width: column, alignment: .leading)
                .padding(.top, CameraFrame.clockCentre - 15)
            content(strip: true)
        }
        .frame(width: column)
        .padding(.leading, CameraFrame.gap)
        // Clear of the line round the screen; over the keyboard there is no line to clear.
        .padding(.bottom, writing ? CameraFrame.gap : ScreenEdgeLine.inset + CameraFrame.gap)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .ignoresSafeArea(.container)
        .overlay {
            ScreenEdgeLine()
                .stroke(Color(hex: StaffDiaryPalette.footYellow), lineWidth: 3)
                .ignoresSafeArea()
                .allowsHitTesting(false)
                .accessibilityHidden(true)
        }
        .overlay { menus.ignoresSafeArea() }
    }

    private var menus: some View {
        GeometryReader { screen in
            let right = screen.size.width - CameraFrame.inset
            let foot = screen.size.height - CameraFrame.inset
            SalonBanner(camera: right)
            CameraStatus(width: screen.size.width)
            VStack(spacing: 0) {
                RailButton(systemName: "list.bullet.rectangle.portrait.fill", label: "Today") {
                    openStaffTab?(.today)
                }
                RailButton(systemName: "book.fill", label: "Diary") { openStaffTab?(.diary) }
                RailButton(systemName: "message.fill", label: "Messages", selected: true) { writing = false }
            }
            .padding(.horizontal, 2)
            .padding(.vertical, 4)
            .modifier(BarPill())
            .accessibilityElement(children: .contain)
            // Sat just above "More".
            .position(x: right, y: foot - CameraFrame.size / 2 - AppSpace.s1 - (3 * RailButton.height + 8) / 2)
            CameraCornerButton(systemName: "ellipsis", label: "More") { openStaffTab?(.more) }
                .position(x: right, y: foot)
        }
    }

    // MARK: Other postures

    private func openPage(strip: Bool) -> some View {
        GeometryReader { space in
            if space.size.width < 600 {
                VStack(spacing: AppSpace.s2) {
                    heading
                    content(strip: strip)
                }
                .padding(AppSpace.s2)
            } else {
                columns(width: space.size.width, strip: strip)
            }
        }
    }

    private func columns(width: CGFloat, strip: Bool) -> some View {
        HStack(spacing: AppSpace.s2) {
            VStack(spacing: CameraFrame.gap) {
                title("Messages")
                list
            }
            .frame(width: width / 3)
            Divider()
            VStack(spacing: CameraFrame.gap) {
                if let thread = openThread {
                    title("\(thread.name) · \(thread.dog)")
                    chat(thread, strip: strip)
                } else {
                    Spacer()
                }
            }
        }
        .padding(AppSpace.s2)
        // Something to read in the second column from the start.
        .onAppear {
            if openID == nil, let first = threads.first { open(first.id) }
        }
    }

    // MARK: Shared

    private func title(_ words: String) -> some View {
        Text(words)
            .font(CameraFrame.lettering)
            .textCase(.uppercase)
            .lineLimit(1)
            .minimumScaleFactor(0.7)
            .foregroundStyle(Color.primary)
            .frame(maxWidth: .infinity, minHeight: 30, alignment: .leading)
            .accessibilityAddTraits(.isHeader)
    }

    /// The narrow screen's one line: the page's name, or whose chat is open and the way back.
    private var heading: some View {
        HStack(spacing: CameraFrame.gap) {
            if let thread = openThread {
                Button {
                    openID = nil
                    draft = ""
                } label: {
                    Image(systemName: "chevron.left")
                        .font(.system(size: 17, weight: .bold))
                        .foregroundStyle(Color.primary)
                        .frame(width: 30, height: 44)
                        .contentShape(Rectangle())
                }
                .accessibilityLabel("All messages")
                title("\(thread.name) · \(thread.dog)")
            } else {
                title("Messages")
                    .padding(.leading, CameraFrame.gap)
            }
        }
    }

    @ViewBuilder
    private func content(strip: Bool) -> some View {
        if let thread = openThread {
            chat(thread, strip: strip)
        } else {
            list
        }
    }

    private var list: some View {
        ScrollView {
            LazyVStack(spacing: 6) {
                ForEach(threads) { thread in
                    Button { open(thread.id) } label: { row(thread) }
                        .buttonStyle(.plain)
                }
                Text("Practice messages. Nothing is sent.")
                    .font(.caption2)
                    .foregroundStyle(AppColor.textSecondary)
            }
        }
        .scrollIndicators(.hidden)
    }

    private func row(_ thread: StaffMessageThread) -> some View {
        let last = thread.messages.last
        let chosen = thread.id == openID
        let shape = RoundedRectangle(cornerRadius: 12, style: .continuous)
        return VStack(alignment: .leading, spacing: 2) {
            HStack(spacing: 6) {
                Text(thread.name).font(.subheadline.weight(.bold))
                Text("\(thread.dog) · \(thread.channel)")
                    .font(.caption).foregroundStyle(AppColor.textSecondary)
                Spacer(minLength: 0)
                Text(last?.time ?? "").font(.caption).foregroundStyle(AppColor.textSecondary)
                if thread.unread {
                    Circle().fill(AppColor.accentBlueDeep).frame(width: 9, height: 9)
                }
            }
            .lineLimit(1)
            Text((last?.fromSalon == true ? "You: " : "") + (last?.text ?? ""))
                .font(thread.unread ? .footnote.weight(.semibold) : .footnote)
                .lineLimit(1)
        }
        .foregroundStyle(AppColor.textPrimary)
        .padding(.horizontal, 12)
        .padding(.vertical, 7)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(
            chosen ? AppColor.accentBlueDeep.opacity(0.14) : Color.primary.opacity(0.04), in: shape)
        .overlay {
            if chosen { shape.strokeBorder(AppColor.accentBlueDeep.opacity(0.6), lineWidth: 1.5) }
        }
        .contentShape(Rectangle())
        .accessibilityElement(children: .combine)
        .accessibilityValue(thread.unread ? "Unread" : "")
        .accessibilityAddTraits(chosen ? .isSelected : [])
    }

    private func chat(_ thread: StaffMessageThread, strip: Bool) -> some View {
        VStack(spacing: CameraFrame.gap) {
            ScrollView {
                VStack(spacing: CameraFrame.gap) {
                    ForEach(thread.messages) { bubble($0) }
                }
            }
            .defaultScrollAnchor(.bottom)
            // A new chat starts at its own latest message.
            .id(thread.id)
            .scrollIndicators(.hidden)
            .scrollDismissesKeyboard(.interactively)
            composer(to: thread, strip: strip)
        }
    }

    private func bubble(_ message: StaffMessage) -> some View {
        VStack(alignment: message.fromSalon ? .trailing : .leading, spacing: 2) {
            Text(message.text)
                .font(.body)
                .foregroundStyle(AppColor.textPrimary)
                .padding(.horizontal, 12)
                .padding(.vertical, 8)
                .background(
                    message.fromSalon
                        ? AppColor.accentBlueDeep.opacity(0.14) : Color.primary.opacity(0.06),
                    in: RoundedRectangle(cornerRadius: 16, style: .continuous))
            Text(message.practice ? "Practice only, not sent" : message.time)
                .font(.caption2)
                .foregroundStyle(AppColor.textSecondary)
        }
        .padding(message.fromSalon ? .leading : .trailing, 48)
        .frame(maxWidth: .infinity, alignment: message.fromSalon ? .trailing : .leading)
        .accessibilityElement(children: .combine)
        .accessibilityHint(message.fromSalon ? "From the salon" : "From the customer")
    }

    private func composer(to thread: StaffMessageThread, strip: Bool) -> some View {
        HStack(alignment: .bottom, spacing: CameraFrame.gap) {
            // Names who the words are going to.
            TextField("Practice reply to \(thread.name)", text: $draft, axis: .vertical)
                .lineLimit(1...4)
                .focused($writing)
                .padding(.horizontal, 14)
                .padding(.vertical, 10)
                .background(Color.primary.opacity(0.06), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
            // Without the strip down the right, Send stays beside the words.
            if !strip { sendButton(size: CameraFrame.size) }
        }
    }

    /// The word and its button under the battery, spaced as the clock and battery are.
    private func stripSend(under battery: CGFloat) -> some View {
        let spacing = CameraFrame.batteryCentre - CameraFrame.clockCentre
        let word = battery + spacing + 1
        return GeometryReader { screen in
            let right = screen.size.width - CameraFrame.inset
            Text("SEND")
                .font(CameraFrame.lettering)
                .foregroundStyle(Color.primary)
                .accessibilityHidden(true)
                .position(x: right, y: word)
            sendButton(size: CameraFrame.ringSize)
                .position(x: right, y: word + spacing)
        }
    }

    private func sendButton(size: CGFloat) -> some View {
        let empty = draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        return CameraCornerButton(systemName: "arrow.up", label: "Send practice reply", size: size) { reply() }
            .disabled(empty)
            .opacity(empty ? 0.35 : 1)
    }

    private func open(_ id: UUID) {
        // Words typed for one person are never carried to another.
        if id != openID { draft = "" }
        openID = id
        markRead(id)
    }

    private func markRead(_ id: UUID) {
        if let i = threads.firstIndex(where: { $0.id == id }) { threads[i].unread = false }
    }

    private func reply() {
        let text = draft.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty, let i = threads.firstIndex(where: { $0.id == openID }) else { return }
        threads[i].messages.append(StaffMessage(fromSalon: true, text: text, time: "Now", practice: true))
        draft = ""
    }
}

#if DEBUG
extension StaffMessageThread {
    /// Made-up customers to match the sample Diary.
    static var samples: [StaffMessageThread] {
        [
            StaffMessageThread(
                name: "Sam Taylor", dog: "Biscuit", channel: "WhatsApp", unread: true,
                messages: [
                    StaffMessage(fromSalon: true, text: "Biscuit is booked for 08:30 on Tuesday.", time: "Mon"),
                    StaffMessage(fromSalon: false, text: "Lovely. He has a little mat behind one ear, can you go gently?", time: "09:12"),
                ]),
            StaffMessageThread(
                name: "Priya Patel", dog: "Bella", channel: "App", unread: true,
                messages: [
                    StaffMessage(fromSalon: false, text: "Running about ten minutes late, sorry!", time: "09:21"),
                ]),
            StaffMessageThread(
                name: "Jo Hughes", dog: "Luna", channel: "WhatsApp", unread: false,
                messages: [
                    StaffMessage(fromSalon: false, text: "What time should I collect Luna?", time: "08:58"),
                    StaffMessage(fromSalon: true, text: "We'll message you as soon as she's ready.", time: "09:03"),
                ]),
            StaffMessageThread(
                name: "Alex Shah", dog: "Moose", channel: "SMS", unread: false,
                messages: [
                    StaffMessage(fromSalon: false, text: "Thank you, he looks brilliant.", time: "Wed"),
                ]),
        ]
    }
}
#endif
