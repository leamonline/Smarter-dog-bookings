import SwiftUI

private struct ScreenColumns: EnvironmentKey {
    static let defaultValue: [CGRect] = []
}

extension EnvironmentValues {
    @Entry var hasUpperPane = false
    @Entry fileprivate var screenDivided = false
    @Entry var screenSafeArea = EdgeInsets()
    fileprivate var screenColumns: [CGRect] {
        get { self[ScreenColumns.self] }
        set { self[ScreenColumns.self] = newValue }
    }
}

private struct AdaptiveScreen<Upper: View>: ViewModifier {
    @ViewBuilder var upper: () -> Upper
    let paired: Bool
    @Environment(\.horizontalSizeClass) private var horizontal
    @Environment(\.verticalSizeClass) private var vertical
    @ScaledMetric(relativeTo: .body) private var minimumColumn: CGFloat = 320

    func body(content: Content) -> some View {
        GeometryReader { proxy in
            let space = layout(in: proxy)
            if let rect = space.upper {
                upper()
                    .frame(width: rect.width, height: rect.height)
                    .clipped()
                    .position(x: rect.midX, y: rect.midY)
            }
            content
                .environment(\.hasUpperPane, space.upper != nil && Upper.self != EmptyView.self)
                .environment(\.screenColumns, space.columns)
                .environment(\.screenDivided, space.divided)
                .environment(\.screenSafeArea, proxy.safeAreaInsets)
                .frame(width: space.bounds.width, height: space.bounds.height)
                .position(x: space.bounds.midX, y: space.bounds.midY)
        }
    }

    private func layout(in proxy: GeometryProxy) -> ScreenSpace {
        var obstacles: [CGRect] = []
        var divided = false
        if #available(iOS 27.1, *) {
            let divisions = proxy.reservedRegions(kind: .division).filter(\.isActive)
            divided = !divisions.isEmpty
            for region in proxy.reservedRegions(kind: .occlusion).filter(\.isActive) + divisions {
                let margins = region.margins
                let dx = max(8, margins.leading, margins.trailing)
                let dy = max(8, margins.top, margins.bottom)
                obstacles.append(region.frame.insetBy(dx: -dx, dy: -dy))
            }
        }
        return ScreenSpace(size: proxy.size, obstacles: obstacles,
                           canPair: paired && (divided || (horizontal == .regular && vertical != .compact)),
                           minimumColumn: minimumColumn)
    }
}

extension View {
    /// Apply inside the native navigation container, once per screen or sheet.
    func adaptiveScreen(paired: Bool = false) -> some View {
        modifier(AdaptiveScreen(upper: { EmptyView() }, paired: paired))
    }

    func adaptiveScreen<Upper: View>(paired: Bool, @ViewBuilder upper: @escaping () -> Upper) -> some View {
        modifier(AdaptiveScreen(upper: upper, paired: paired))
    }
}

/// Keep both children and their parent scroll view alive as the axis changes.
struct AdaptivePair<First: View, Second: View>: View {
    @Environment(\.screenColumns) private var columns
    @Environment(\.hasUpperPane) private var separated
    var spacing: CGFloat = V2Space.section
    /// True when the first child is a heading that the upper pane shows instead. Set it false
    /// for two columns of ordinary content, which both stay when there is an upper pane.
    var firstMovesUp = true
    @ViewBuilder var first: () -> First
    @ViewBuilder var second: () -> Second

    var body: some View {
        let split = columns.count == 2
        let layout = split
            ? AnyLayout(HStackLayout(alignment: .top, spacing: columns[1].minX - columns[0].maxX))
            : AnyLayout(VStackLayout(alignment: .leading, spacing: separated && firstMovesUp ? 0 : spacing))
        layout {
            if !(separated && firstMovesUp) {
                first().frame(width: split ? columns[0].width : nil, alignment: .leading)
            }
            second().frame(width: split ? columns[1].width : nil, alignment: .leading)
        }
    }
}

extension View {
    /// Keeps cards and buttons a comfortable width on a wide screen. Beside another column,
    /// pass the edge that faces it so the pair sits together in the middle.
    func readingColumn(_ alignment: Alignment = .center) -> some View {
        frame(maxWidth: V2Space.column).frame(maxWidth: .infinity, alignment: alignment)
    }
}

struct ActionPane<Content: View>: View {
    @Environment(\.screenColumns) private var columns
    @ViewBuilder var content: () -> Content

    var body: some View {
        content()
            .frame(width: columns.last?.width)
            .frame(maxWidth: .infinity, alignment: .trailing)
    }
}

/// Retain the user's offset while a larger viewport temporarily makes it
/// unreachable. A new drag replaces that offset, including a drag to the top.
struct ReadingScroll<Content: View>: View {
    @ViewBuilder var content: () -> Content
    @State private var position = ScrollPosition()
    @State private var userOffset: CGFloat?

    var body: some View {
        ScrollView { content() }
            .scrollPosition($position)
            .onScrollPhaseChange { old, new, context in
                if new == .idle && (old == .interacting || old == .decelerating) {
                    let geometry = context.geometry
                    userOffset = max(0, geometry.contentOffset.y + geometry.contentInsets.top)
                }
            }
            .onScrollGeometryChange(for: CGSize.self) { $0.containerSize } action: { old, new in
                guard old.width != new.width, let userOffset else { return }
                position.scrollTo(y: userOffset)
            }
    }
}

/// Tells its content whether the screen is currently split into two columns.
struct ScreenPairReader<Content: View>: View {
    @Environment(\.screenColumns) private var columns
    @ViewBuilder var content: (_ isPaired: Bool) -> Content

    var body: some View {
        content(columns.count == 2)
    }
}

/// Tells its content whether three columns fit: a wide screen lying flat, at ordinary text sizes.
struct ThreeColumnReader<Content: View>: View {
    @Environment(\.screenColumns) private var columns
    @Environment(\.screenDivided) private var divided
    @Environment(\.dynamicTypeSize) private var typeSize
    /// `book` is a half-open screen folded down the middle, with a column on each side.
    @ViewBuilder var content: (_ fitsThree: Bool, _ book: StaffDiaryFold?) -> Content

    var body: some View {
        let split = columns.count == 2
        let layout = StaffDiarySelector.wideLayout(
            left: split ? columns[0].width : 0, right: split ? columns[1].width : 0,
            gap: split ? columns[1].minX - columns[0].maxX : 0,
            divided: divided, accessibilityText: typeSize.isAccessibilitySize)
        content(layout.fitsThree, layout.fold)
    }
}

/// Puts a rail of controls at the far right: in the margin the system's side bar already
/// takes, under the clock and battery, or as a narrow column of its own when there is none.
struct SideRail<Content: View, Rail: View>: View {
    var showsRail = true
    /// Set to stand the rail this far up from the foot, not under the clock.
    var railBottom: CGFloat? = nil
    @Environment(\.screenSafeArea) private var safeArea
    @ViewBuilder var content: () -> Content
    @ViewBuilder var rail: () -> Rail

    /// The tab bar's pill on a wide Duo, measured from a screenshot: how wide it is, and how
    /// far its centre line is in from the screen's edge.
    private let barWidth: CGFloat = 48
    private let barCentre: CGFloat = 48

    /// How far down the clock and Wi-Fi reach on a wide Duo, with a little air.
    private let statusDepth: CGFloat = 112

    var body: some View {
        let inMargin = showsRail && safeArea.trailing >= 56
        // The system's margin is a little wider than the pills need; the content has the rest.
        let spare = inMargin ? max(0, safeArea.trailing - barCentre - barWidth / 2 - 4) : 0
        HStack(alignment: .top, spacing: 0) {
            content()
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .padding(.trailing, -spare)
            if showsRail && !inMargin {
                rail()
                    .padding(.top, railBottom == nil ? 8 : 0)
                    .padding(.bottom, railBottom ?? 0)
                    .frame(width: 68)
                    .frame(maxHeight: .infinity, alignment: railBottom == nil ? .top : .bottom)
            }
        }
        .overlay(alignment: railBottom == nil ? .topTrailing : .bottomTrailing) {
            if inMargin {
                rail()
                    .padding(.top, railBottom == nil ? max(8, statusDepth - safeArea.top) : 0)
                    .padding(.bottom, railBottom ?? 0)
                    .frame(width: barWidth)
                    .offset(x: max(0, safeArea.trailing - barCentre + barWidth / 2))
            }
        }
    }
}

/// A list on the left and the selected item's detail on the right when the screen is split
/// into two columns. In one column only the list shows, and the caller presents the detail
/// another way (a sheet). The list is always the first child of the same layout, so its
/// scroll position and state survive moving between one and two columns.
struct MasterDetailPair<Master: View, Detail: View>: View {
    @Environment(\.screenColumns) private var columns
    @ViewBuilder var master: () -> Master
    @ViewBuilder var detail: () -> Detail

    var body: some View {
        let split = columns.count == 2
        let layout = split
            ? AnyLayout(HStackLayout(alignment: .top, spacing: columns[1].minX - columns[0].maxX))
            : AnyLayout(VStackLayout(alignment: .leading, spacing: 0))
        layout {
            master()
                .frame(width: split ? columns[0].width : nil)
                .frame(maxHeight: .infinity)
            if split {
                detail()
                    .frame(width: columns[1].width)
                    .frame(maxHeight: .infinity)
            }
        }
    }
}

/// Tells its content whether the screen has a separate upper pane (a half-folded seated phone).
struct UpperPaneReader<Content: View>: View {
    @Environment(\.hasUpperPane) private var separated
    @ViewBuilder var content: (_ hasUpperPane: Bool) -> Content

    var body: some View {
        content(separated)
    }
}
