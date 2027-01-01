import SwiftUI

/// The folded iPhone Duo screen as the staff pages draw it: the salon's name running into the
/// camera, the time and battery under it, and round or pill buttons down the right side.
enum CameraFrame {
    /// The camera hole's centre, in from the right and down from the top, and its width.
    static let inset: CGFloat = 48
    static let size: CGFloat = 37
    /// The status strip's clock and battery, which these pages draw themselves.
    static let clockCentre: CGFloat = 92.7
    static let clockLettering: CGFloat = 15.7
    static let clockWidth: CGFloat = 41.3
    static let batteryCentre: CGFloat = 130
    static let gap: CGFloat = 8
    /// The battery ring's width, edge to edge.
    static let ringSize: CGFloat = 41
    /// The system's own battery ring on the open screen sits higher than the folded one.
    static let openBatteryCentre: CGFloat = 78

    static var lettering: Font { .system(size: clockLettering, weight: .bold, design: .rounded) }

    /// Whether this is the folded screen, held upright, with its status strip down the right.
    static func fits(_ size: CGSize, trailingInset: CGFloat) -> Bool {
        size.height > size.width && size.width < 600 && trailingInset >= 56
    }
}

/// The time and battery where the status strip had them.
struct CameraStatus: View {
    let width: CGFloat

    var body: some View {
        let right = width - CameraFrame.inset
        TimelineView(.everyMinute) { _ in
            Text(Date.now, format: .dateTime.hour(.twoDigits(amPM: .omitted)).minute(.twoDigits))
                .font(CameraFrame.lettering)
                .foregroundStyle(Color.primary)
        }
        .position(x: right, y: CameraFrame.clockCentre)
        BatteryRing()
            .position(x: right, y: CameraFrame.batteryCentre)
    }
}

/// A button in the black circle, the camera hole's size.
struct CameraCornerButton: View {
    let systemName: String
    let label: String
    var size = CameraFrame.size
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(systemName: systemName)
                .font(.system(size: 17, weight: .bold))
                .foregroundStyle(.white)
                .frame(width: size, height: size)
                .background(.black, in: Circle())
                .frame(width: 44, height: 44)
                .contentShape(Rectangle())
        }
        .accessibilityLabel(label)
    }
}

/// One button in a side pill.
struct RailButton: View {
    static let height: CGFloat = 52

    let systemName: String
    let label: String
    var selected = false
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(systemName: systemName)
                // A fixed size, as the tab bar's icons are.
                .font(.system(size: 20, weight: .semibold))
                .foregroundStyle(selected ? AppColor.accentBlueDeep : Color.primary)
                .frame(width: 44, height: Self.height)
                // The screen showing is marked as the tab bar marks it.
                .background(selected ? Color.primary.opacity(0.08) : .clear, in: Capsule())
                .contentShape(Rectangle())
        }
        .accessibilityLabel(label)
        .accessibilityAddTraits(selected ? .isSelected : [])
    }
}
