import SwiftUI

/// Customer visual language, light only. Staff screens keep `AppColor`.
enum V2Color {
    static let paper = Color("Paper")
    static let paperDeep = Color("PaperDeep")
    static let paperLine = Color("PaperLine")
    static let card = Color("Card")
    static let ink = Color("Ink")
    static let inkSoft = Color("InkSoft")
    static let muted = Color("Muted")
    static let brandBlue = Color("BrandBlue")
    static let sky = Color("Sky")
    static let navy = Color("Navy")
    static let flyerBlue = Color("FlyerBlue")
    static let actionYellow = Color("ActionYellow")
    static let actionYellowPressed = Color("ActionYellowPressed")
    static let confirmedTint = Color("StatusConfirmedTint")
    static let confirmedInk = Color("StatusConfirmedInk")
    static let collectedTint = Color("StatusCollectedTint")
    static let collectedInk = Color("StatusCollectedInk")
    static let arrivedTint = Color("StatusArrivedTint")
    static let arrivedInk = Color("StatusArrivedInk")
    static let readyTint = Color("StatusReadyTint")
    static let readyInk = Color("StatusReadyInk")
    static let expectedTint = Color("StatusExpectedTint")
    static let expectedInk = Color("StatusExpectedInk")
    static let cancelledTint = Color("StatusCancelledTint")
    static let cancelledInk = Color("StatusCancelledInk")
}

enum V2Font {
    static func custom(_ name: String, size: CGFloat, relativeTo style: Font.TextStyle) -> Font {
        .custom(name, size: size, relativeTo: style)
    }

    static var heroTitle: Font { custom("Poppins-Black", size: 44, relativeTo: .largeTitle) }
    static var heroTitleSignIn: Font { custom("Poppins-Black", size: 40, relativeTo: .largeTitle) }
    static var stepTitle: Font { custom("Poppins-Black", size: 32, relativeTo: .title) }
    static var pageTitle: Font { custom("Poppins-Bold", size: 28, relativeTo: .title) }
    static var bigTime: Font { custom("Poppins-Bold", size: 34, relativeTo: .largeTitle) }
    static var dayNumber: Font { custom("Poppins-Bold", size: 20, relativeTo: .title3) }
    static var serviceName: Font { custom("Poppins-Bold", size: 17, relativeTo: .headline) }
    static var noteLine: Font { custom("Poppins-SemiBold", size: 16, relativeTo: .headline) }
    static var cardTitle: Font { custom("Montserrat-Bold", size: 16, relativeTo: .headline) }
    static var bodyLarge: Font { custom("Montserrat-Medium", size: 17, relativeTo: .body) }
    static var body: Font { custom("Montserrat-Medium", size: 15, relativeTo: .body) }
    static var bubble: Font { custom("Montserrat-Medium", size: 17, relativeTo: .body) }
    static var meta: Font { custom("Montserrat-Medium", size: 13, relativeTo: .footnote) }
    static var metaSemi: Font { custom("Montserrat-SemiBold", size: 13, relativeTo: .footnote) }
    static var fromPrice: Font { custom("Montserrat-SemiBold", size: 13, relativeTo: .footnote) }
    static var price: Font { custom("Montserrat-Bold", size: 15, relativeTo: .subheadline) }
    static var button: Font { custom("Montserrat-Bold", size: 17, relativeTo: .headline) }
    static var link: Font { custom("Montserrat-Bold", size: 15, relativeTo: .subheadline) }
    static var pill: Font { custom("Montserrat-Bold", size: 12.5, relativeTo: .caption) }
    static var label: Font { custom("Montserrat-Bold", size: 12, relativeTo: .caption) }
    static var fieldLabel: Font { custom("Montserrat-Bold", size: 13, relativeTo: .caption) }
    static var nav: Font { custom("Montserrat-SemiBold", size: 17, relativeTo: .body) }
    static var script: Font { custom("Caveat-Bold", size: 32, relativeTo: .title) }
    static var scriptSmall: Font { custom("Caveat-Bold", size: 22, relativeTo: .title2) }
    static var sender: Font { custom("Montserrat-Bold", size: 12, relativeTo: .caption) }
    static var timestamp: Font { custom("Montserrat-SemiBold", size: 12, relativeTo: .caption2) }
    static var threadTitle: Font { custom("Poppins-Bold", size: 22, relativeTo: .title2) }
}

enum V2Space {
    static let side: CGFloat = 20
    static let section: CGFloat = 18
    /// The widest a column of cards reads well.
    static let column: CGFloat = 460
}

struct FlyerStripe: View {
    var thick = false

    private let weights: [CGFloat] = [1, 2.1, 1, 1, 1, 2.1, 1, 1, 1]
    private var colours: [Color] {
        let blue = V2Color.flyerBlue
        let yellow = V2Color.actionYellow
        let navy = V2Color.navy
        return [blue, blue, yellow, blue, navy, blue, blue, blue, yellow]
    }

    var body: some View {
        let height: CGFloat = thick ? 16 : 7
        let gap: CGFloat = thick ? 6 : 4
        let radius: CGFloat = thick ? 5 : 3
        GeometryReader { proxy in
            let gaps = CGFloat(weights.count - 1) * gap
            let usable = max(0, proxy.size.width - gaps)
            let unit = usable / weights.reduce(0, +)
            HStack(spacing: gap) {
                ForEach(weights.indices, id: \.self) { index in
                    RoundedRectangle(cornerRadius: radius, style: .continuous)
                        .fill(colours[index])
                        .frame(width: unit * weights[index])
                }
            }
        }
        .frame(height: height)
        .accessibilityHidden(true)
    }
}

struct Swash: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path()
        let sx = rect.width / 300
        let sy = rect.height / 24
        path.move(to: CGPoint(x: 4 * sx, y: 17 * sy))
        path.addCurve(
            to: CGPoint(x: 296 * sx, y: 10 * sy),
            control1: CGPoint(x: 70 * sx, y: 7 * sy),
            control2: CGPoint(x: 160 * sx, y: 5 * sy)
        )
        return path
    }
}

struct SwashUnderline: View {
    var progress: CGFloat = 1

    var body: some View {
        Swash()
            .trim(from: 0, to: max(progress, 0.001))
            .stroke(V2Color.actionYellow, style: StrokeStyle(lineWidth: 9, lineCap: .round))
            .accessibilityHidden(true)
    }
}

/// Yellow highlighter behind hero words. Decoration only.
struct Highlighter: View {
    var progress: CGFloat = 1

    var body: some View {
        RoundedRectangle(cornerRadius: 8, style: .continuous)
            .fill(V2Color.actionYellow)
            .scaleEffect(x: max(progress, 0.001), y: 1, anchor: .leading)
            .rotationEffect(.degrees(-1.6))
            .accessibilityHidden(true)
    }
}

struct V2Shadow: ViewModifier {
    var lift = false

    func body(content: Content) -> some View {
        content.shadow(
            color: V2Color.ink.opacity(lift ? 0.18 : 0.10),
            radius: lift ? 14 : 10,
            x: 0,
            y: lift ? 12 : 6
        )
    }
}

extension View {
    func v2Shadow(lift: Bool = false) -> some View { modifier(V2Shadow(lift: lift)) }

    func v2Card() -> some View {
        padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background {
                if #available(iOS 26, *) {
                    V2Color.card.clipShape(.rect(corners: .concentric(minimum: .fixed(16))))
                } else {
                    RoundedRectangle(cornerRadius: 16, style: .continuous).fill(V2Color.card)
                }
            }
            .v2Shadow()
    }
}

struct V2PrimaryButton: View {
    let title: String
    var enabled = true
    var busy = false
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Text(title)
                .font(V2Font.button)
                .foregroundStyle(V2Color.ink)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 20)
                .padding(.vertical, 10)
                .frame(maxWidth: .infinity, minHeight: 54)
                .fixedSize(horizontal: false, vertical: true)
                .background(enabled ? V2Color.actionYellow : V2Color.actionYellow.opacity(0.45), in: V2ButtonShape())
        }
        .buttonStyle(YellowPressStyle())
        .disabled(!enabled || busy)
        .shadow(color: V2Color.actionYellow.opacity(enabled ? 0.55 : 0), radius: 10, y: 8)
        .accessibilityLabel(title)
    }
}

/// Looks like a capsule at the usual height. Taller, for large text, its corners stay
/// small enough not to cut into the label.
private struct V2ButtonShape: Shape {
    func path(in rect: CGRect) -> Path {
        RoundedRectangle(cornerRadius: 27, style: .continuous).path(in: rect)
    }
}

private struct YellowPressStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .background(configuration.isPressed ? V2Color.actionYellowPressed : Color.clear, in: V2ButtonShape())
    }
}

struct V2TextLink: View {
    let title: String
    let action: () -> Void

    var body: some View {
        Button(title, action: action)
            .font(V2Font.link)
            .foregroundStyle(V2Color.brandBlue)
            .frame(minHeight: 44)
    }
}

struct V2IconButton: View {
    let systemName: String
    let label: String
    var tint: Color = V2Color.ink
    let action: () -> Void

    var body: some View {
        Group {
            if #available(iOS 26, *) {
                Button(label, systemImage: systemName, action: action)
                    .labelStyle(.iconOnly)
                    .controlSize(.large)
                    .buttonBorderShape(.circle)
                    .buttonStyle(.glass)
                    .tint(tint)
            } else {
                Button(action: action) {
                    Image(systemName: systemName)
                        .font(.system(size: 18, weight: .semibold))
                        .foregroundStyle(tint)
                        .frame(width: 44, height: 44)
                        .background(V2Color.card, in: Circle())
                        .v2Shadow()
                }
                .buttonStyle(.plain)
            }
        }
        .accessibilityLabel(label)
    }
}

struct V2Field: View {
    let title: String
    var focused: Bool
    @ViewBuilder var content: () -> AnyView

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title)
                .font(V2Font.fieldLabel)
                .foregroundStyle(V2Color.ink)
            content()
                .font(V2Font.bodyLarge)
                .foregroundStyle(V2Color.ink)
                .padding(.horizontal, 16)
                .frame(maxWidth: .infinity, minHeight: 50, alignment: .leading)
                .background(V2Color.card, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                .overlay(
                    RoundedRectangle(cornerRadius: 12, style: .continuous)
                        .strokeBorder(focused ? V2Color.brandBlue : V2Color.paperLine, lineWidth: focused ? 2 : 1.5)
                )
        }
    }
}

struct V2Label: View {
    let text: String

    var body: some View {
        Text(text)
            .font(V2Font.label)
            .tracking(1.44)
            .foregroundStyle(V2Color.inkSoft)
            .accessibilityAddTraits(.isHeader)
    }
}

struct PageTitle: View {
    let text: String
    var centered = false

    var body: some View {
        Text(text)
            .font(V2Font.pageTitle)
            .tracking(-0.42)
            .foregroundStyle(V2Color.ink)
            .background(alignment: .bottom) {
                SwashUnderline()
                    .frame(height: 10)
                    .offset(y: 6)
            }
            .padding(.bottom, 6)
            .frame(maxWidth: centered ? .infinity : nil, alignment: centered ? .center : .leading)
            .accessibilityAddTraits(.isHeader)
    }
}

struct StepTitle: View {
    let text: String

    var body: some View {
        Text(text)
            .font(V2Font.stepTitle)
            .tracking(-0.96)
            .foregroundStyle(V2Color.ink)
            .background(alignment: .bottom) {
                SwashUnderline()
                    .frame(height: 12)
                    .offset(y: 4)
            }
            .padding(.bottom, 4)
            .fixedSize(horizontal: false, vertical: true)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(text)
            .accessibilityAddTraits(.isHeader)
    }
}

struct MascotBadge: View {
    let name: String
    var size: CGFloat
    var ring: CGFloat? = nil

    var body: some View {
        let line = ring ?? (size < 48 ? 2 : 3)
        Image(name)
            .resizable()
            .scaledToFill()
            .frame(width: size, height: size)
            .clipShape(Circle())
            .overlay(Circle().strokeBorder(V2Color.card, lineWidth: line))
            .v2Shadow()
            .accessibilityHidden(true)
    }
}

struct BrandLogo: View {
    var size: CGFloat
    var lift = false
    var label: String? = nil

    var body: some View {
        Image("BrandLogo")
            .resizable()
            .scaledToFit()
            .frame(width: size, height: size)
            .v2Shadow(lift: lift)
            .accessibilityLabel(label ?? "")
            .accessibilityHidden(label == nil)
    }
}

struct V2SizeChip: View {
    let letter: String?
    /// The circle grows with the text size, so the letter stays inside it.
    @ScaledMetric(relativeTo: .footnote) private var side: CGFloat = 24

    var body: some View {
        let isLarge = letter == "L"
        Text(letter ?? "–")
            .font(V2Font.pill)
            .foregroundStyle(isLarge ? V2Color.card : V2Color.ink)
            .frame(width: side, height: side)
            .background(isLarge ? V2Color.navy : V2Color.card, in: Circle())
            .overlay(Circle().strokeBorder(isLarge ? V2Color.navy : V2Color.ink, lineWidth: 2))
            .accessibilityLabel(words)
    }

    private var words: String {
        switch letter {
        case "S": "Small"
        case "M": "Medium"
        case "L": "Large"
        default: "Size not confirmed"
        }
    }
}

struct StatusPill: View {
    let word: String
    var kind: Kind = .confirmed

    enum Kind { case confirmed, collected, arrived, ready, expected, cancelled, unconfirmed }

    var body: some View {
        Text(word)
            .font(V2Font.pill)
            .foregroundStyle(ink)
            .padding(.horizontal, 11)
            .padding(.vertical, 4)
            .background(fill, in: Capsule())
            .accessibilityLabel(word)
    }

    private var fill: Color {
        switch kind {
        case .confirmed: V2Color.confirmedTint
        case .collected: V2Color.collectedTint
        case .arrived: V2Color.arrivedTint
        case .ready: V2Color.readyTint
        case .expected: V2Color.expectedTint
        case .cancelled: V2Color.cancelledTint
        case .unconfirmed: V2Color.cancelledInk
        }
    }

    private var ink: Color {
        switch kind {
        case .confirmed: V2Color.confirmedInk
        case .collected: V2Color.collectedInk
        case .arrived: V2Color.arrivedInk
        case .ready: V2Color.readyInk
        case .expected: V2Color.expectedInk
        case .cancelled: V2Color.cancelledInk
        case .unconfirmed: V2Color.cancelledTint
        }
    }

    static func kind(for status: String) -> Kind {
        switch status {
        case "Reconfirmed", "Booked": .confirmed
        case "Arrived": .arrived
        case "Ready for collection": .ready
        case "Completed": .collected
        case "Cancelled", "No-show": .cancelled
        default: .expected
        }
    }
}

struct SelectionTick: View {
    var size: CGFloat = 22
    var radius: CGFloat = 7

    var body: some View {
        Image(systemName: "checkmark")
            .font(.system(size: size * 0.55, weight: .bold))
            .foregroundStyle(V2Color.card)
            .frame(width: size, height: size)
            .background(V2Color.brandBlue, in: RoundedRectangle(cornerRadius: radius, style: .continuous))
            .accessibilityHidden(true)
    }
}

struct DogChip: View {
    let name: String
    var initial: String
    var photo: Image? = nil
    var selected: Bool
    /// Why this dog cannot be picked, for a screen reader.
    var unavailableReason: String? = nil
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 8) {
                avatar
                Text(name)
                    .font(V2Font.price)
                    .foregroundStyle(selected ? V2Color.brandBlue : V2Color.ink)
                if selected { SelectionTick() }
            }
            .padding(.leading, 5)
            .padding(.trailing, 8)
            .frame(minHeight: 44)
            .background(selected ? V2Color.sky : V2Color.card, in: Capsule())
            .overlay(Capsule().strokeBorder(selected ? V2Color.brandBlue : V2Color.paperLine, lineWidth: 2))
        }
        .buttonStyle(.plain)
        .accessibilityLabel(name)
        .accessibilityValue(unavailableReason ?? "")
        .accessibilityAddTraits(selected ? .isSelected : [])
    }

    @ViewBuilder private var avatar: some View {
        if let photo {
            photo.resizable().scaledToFill().frame(width: 30, height: 30).clipShape(Circle())
        } else {
            Text(initial)
                .font(V2Font.metaSemi)
                .foregroundStyle(V2Color.inkSoft)
                .frame(width: 30, height: 30)
                .background(V2Color.paperDeep, in: Circle())
        }
    }
}

struct ServiceTile: View {
    let name: String
    let mascot: String
    let price: String
    var from: Bool
    var selected: Bool
    /// Full-width add-on row. Nothing in the app sets this: nails are walk-in only.
    var compact = false
    var detail: String? = nil
    /// Named in speech when a visit has a row of services for each dog.
    var spokenDogName: String? = nil
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Group {
                if compact { row } else { stack }
            }
            .padding(12)
            .frame(maxWidth: .infinity, minHeight: compact ? 76 : 150, alignment: compact ? .leading : .center)
            .background(selected ? V2Color.sky : V2Color.card, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 20, style: .continuous)
                    .strokeBorder(selected ? V2Color.brandBlue : V2Color.ink.opacity(0.05), lineWidth: selected ? 2 : 1)
            )
            .v2Shadow()
            .overlay(alignment: .topTrailing) {
                if selected && !compact {
                    SelectionTick(size: 26, radius: 8)
                        .padding(10)
                }
            }
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(BookingSpeech.service(name, price: price, from: from, dogName: spokenDogName))
        .accessibilityAddTraits(selected ? [.isButton, .isSelected] : .isButton)
    }

    private var stack: some View {
        VStack(spacing: 10) {
            MascotBadge(name: mascot, size: 96)
            Text(name)
                .font(V2Font.serviceName)
                .tracking(-0.17)
                .foregroundStyle(selected ? V2Color.brandBlue : V2Color.ink)
                .multilineTextAlignment(.center)
                .lineLimit(2)
            priceLine
        }
    }

    /// Full-width add-on row. Not shown: nails are walk-in only.
    private var row: some View {
        HStack(spacing: 12) {
            MascotBadge(name: mascot, size: 52)
            VStack(alignment: .leading, spacing: 2) {
                Text(name)
                    .font(V2Font.serviceName)
                    .foregroundStyle(selected ? V2Color.brandBlue : V2Color.ink)
                if let detail {
                    Text(detail)
                        .font(V2Font.meta)
                        .foregroundStyle(V2Color.inkSoft)
                }
            }
            Spacer(minLength: 8)
            Text(price)
                .font(V2Font.price)
                .foregroundStyle(V2Color.ink)
            if selected { SelectionTick(size: 26, radius: 8) }
        }
    }

    private var priceLine: some View {
        HStack(spacing: 4) {
            if from {
                Text("from")
                    .font(V2Font.fromPrice)
                    .foregroundStyle(V2Color.inkSoft)
            }
            Text(price)
                .font(V2Font.price)
                .foregroundStyle(V2Color.ink)
        }
    }
}

struct DateTile: View {
    let weekday: String
    let day: String
    var selected: Bool
    var enabled: Bool
    var spoken: String
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            VStack(spacing: 2) {
                Text(weekday)
                    .font(V2Font.label)
                    .tracking(0.6)
                Text(day)
                    .font(V2Font.dayNumber)
            }
            .lineLimit(1)
            .foregroundStyle(selected ? V2Color.brandBlue : (enabled ? V2Color.ink : V2Color.muted))
            // 62 points at the usual text size, and larger text takes the room it needs.
            .padding(6)
            .frame(minWidth: 62, minHeight: 62)
            .fixedSize()
            .background(selected ? V2Color.sky : V2Color.card, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 14, style: .continuous)
                    .strokeBorder(selected ? V2Color.brandBlue : V2Color.paperLine, lineWidth: 2)
            )
        }
        .buttonStyle(.plain)
        .disabled(!enabled)
        .accessibilityLabel(spoken)
        .accessibilityAddTraits(selected ? .isSelected : [])
    }
}

struct TimeCapsule: View {
    let time: String
    var selected: Bool
    var available: Bool
    let action: () -> Void

    var body: some View {
        if available {
            Button(action: action) {
                label
                    .background(selected ? V2Color.sky : V2Color.card, in: Capsule())
                    .overlay(Capsule().strokeBorder(selected ? V2Color.brandBlue : V2Color.paperLine, lineWidth: 2))
            }
            .buttonStyle(.plain)
            .accessibilityLabel(time)
            .accessibilityAddTraits(selected ? .isSelected : [])
        } else {
            label
                .strikethrough()
                .background(Color.clear, in: Capsule())
                .overlay(Capsule().strokeBorder(V2Color.paperLine, style: StrokeStyle(lineWidth: 2, dash: [4, 3])))
                .accessibilityLabel("\(time), unavailable")
        }
    }

    private var label: some View {
        Text(time)
            .font(V2Font.metaSemi)
            .foregroundStyle(selected ? V2Color.brandBlue : (available ? V2Color.ink : V2Color.muted))
            .frame(maxWidth: .infinity, minHeight: 44)
    }
}

struct NoteRow: View {
    let mascot: String
    let line: String
    let fullNote: String

    var body: some View {
        HStack(spacing: 12) {
            MascotBadge(name: mascot, size: 42, ring: 2)
            Text(line)
                .font(V2Font.noteLine)
                .foregroundStyle(V2Color.ink)
                .lineLimit(2)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .frame(minHeight: 64)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(fullNote)
    }
}

struct DogPhotoView: View {
    var path: String?
    var initial: String
    var size: CGFloat

    var body: some View {
        Group {
            if let path, !path.isEmpty {
                AsyncDogPhoto(path: path, size: size, fallback: initial)
            } else {
                placeholder
            }
        }
        .frame(width: size, height: size)
    }

    private var placeholder: some View {
        Text(initial)
            .font(V2Font.pageTitle)
            .foregroundStyle(V2Color.inkSoft)
            .frame(width: size, height: size)
            .background(V2Color.paperDeep)
    }
}

private struct AsyncDogPhoto: View {
    let path: String
    let size: CGFloat
    let fallback: String
    @State private var image: Image?

    var body: some View {
        Group {
            if let image {
                image.resizable().scaledToFill()
            } else {
                Text(fallback)
                    .font(V2Font.cardTitle)
                    .foregroundStyle(V2Color.inkSoft)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background(V2Color.paperDeep)
            }
        }
        .frame(width: size, height: size)
        .clipped()
        .task(id: path) {
            image = await DogPhotoClient.shared?.image(at: path)
        }
    }
}

struct TapedPolaroid: View {
    var path: String?
    var initial: String
    var mount: CGFloat
    var caption: String
    var settled: Bool
    var reduceMotion: Bool

    var body: some View {
        let pose = (settled || reduceMotion) ? PolaroidPose.settled : PolaroidPose.start
        VStack(spacing: 6) {
            DogPhotoView(path: path, initial: initial, size: mount - 20)
                .clipShape(RoundedRectangle(cornerRadius: 2, style: .continuous))
            Text(caption)
                .font(mount < 210 ? V2Font.scriptSmall : Font.custom("Caveat-Bold", size: 27, relativeTo: .title2))
                .foregroundStyle(V2Color.brandBlue)
                .frame(maxWidth: .infinity)
                .accessibilityHidden(true)
        }
        .padding(.horizontal, 10)
        .padding(.top, 10)
        .padding(.bottom, mount < 210 ? 16 : 28)
        .frame(width: mount)
        .background(V2Color.card, in: RoundedRectangle(cornerRadius: 2, style: .continuous))
        .v2Shadow(lift: true)
        .overlay(alignment: .top) { tape }
        .rotationEffect(.degrees(pose.angle))
        .offset(y: pose.y)
        .accessibilityHidden(true)
    }

    private var tape: some View {
        Rectangle()
            .fill(V2Color.actionYellow.opacity(0.72))
            .frame(width: mount * 0.42, height: 24)
            .rotationEffect(.degrees(-3))
            .offset(y: -12)
    }
}

private struct PolaroidPose {
    var y: CGFloat
    var angle: Double
    static let start = PolaroidPose(y: -26, angle: -9)
    static let settled = PolaroidPose(y: 0, angle: -3)
}

struct ChatBubble: View {
    var outgoing: Bool
    var text: String
    var sender: String? = nil
    var time: String
    var showMeta: Bool

    var body: some View {
        HStack(alignment: .bottom, spacing: 8) {
            if outgoing { Spacer(minLength: 40) }
            if !outgoing && showMeta {
                BrandLogo(size: 30)
            }
            VStack(alignment: outgoing ? .trailing : .leading, spacing: 4) {
                bubble
                if showMeta {
                    Text(time)
                        .font(V2Font.timestamp)
                        .foregroundStyle(V2Color.muted)
                }
            }
            .frame(maxWidth: 280, alignment: outgoing ? .trailing : .leading)
            if !outgoing { Spacer(minLength: 40) }
        }
    }

    private var bubble: some View {
        VStack(alignment: .leading, spacing: 4) {
            if let sender, !outgoing {
                Text(sender)
                    .font(V2Font.sender)
                    .foregroundStyle(V2Color.brandBlue)
            }
            Text(text)
                .font(V2Font.bubble)
                .foregroundStyle(outgoing ? V2Color.paper : V2Color.ink)
                .fixedSize(horizontal: false, vertical: true)
        }
        .padding(.vertical, 13)
        .padding(.horizontal, 17)
        .background(outgoing ? V2Color.ink : V2Color.card, in: shape)
        .overlay {
            if !outgoing {
                shape.strokeBorder(V2Color.ink.opacity(0.05), lineWidth: 1)
            }
        }
        .v2Shadow(lift: false)
    }

    private var shape: UnevenRoundedRectangle {
        UnevenRoundedRectangle(
            cornerRadii: RectangleCornerRadii(
                topLeading: 24,
                bottomLeading: outgoing ? 24 : 8,
                bottomTrailing: outgoing ? 8 : 24,
                topTrailing: 24
            )
        )
    }
}

@MainActor
enum CustomerTabBar {
    static func install() {
        let appearance = UITabBarAppearance()
        appearance.configureWithOpaqueBackground()
        let card = UIColor(red: 1, green: 1, blue: 1, alpha: 0.94)
        let line = UIColor(red: 228 / 255, green: 217 / 255, blue: 203 / 255, alpha: 1)
        let muted = UIColor(red: 87 / 255, green: 103 / 255, blue: 124 / 255, alpha: 1)
        let blue = UIColor(red: 42 / 255, green: 98 / 255, blue: 168 / 255, alpha: 1)
        appearance.backgroundColor = card
        appearance.shadowColor = line
        let font = UIFont(name: "Montserrat-SemiBold", size: 10) ?? .systemFont(ofSize: 10, weight: .semibold)
        for item in [appearance.stackedLayoutAppearance.normal, appearance.inlineLayoutAppearance.normal, appearance.compactInlineLayoutAppearance.normal] {
            item.iconColor = muted
            item.titleTextAttributes = [.foregroundColor: muted, .font: font]
        }
        for item in [appearance.stackedLayoutAppearance.selected, appearance.inlineLayoutAppearance.selected, appearance.compactInlineLayoutAppearance.selected] {
            item.iconColor = blue
            item.titleTextAttributes = [.foregroundColor: blue, .font: font]
        }
        UITabBar.appearance().standardAppearance = appearance
        UITabBar.appearance().scrollEdgeAppearance = appearance
    }
}
