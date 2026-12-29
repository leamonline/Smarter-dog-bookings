#if canImport(CoreGraphics)
import CoreGraphics
#endif
import Foundation

/// Rectangles are local to the safe content area, including any system bars.
/// A sheet or Split View window may contain only part of a reserved region.
struct ScreenSpace {
    var bounds: CGRect
    var columns: [CGRect]
    var upper: CGRect?
    /// A vertical fold or cut runs down the screen, so content must not cross it.
    var divided = false

    /// A bar pinned under scrolling content may take at most half the height. Taller than
    /// that (large text, a small or folded screen) it belongs at the end of the scroll, so
    /// the choices above it can still be reached.
    static func pinsActionBar(barHeight: CGFloat, available: CGFloat) -> Bool {
        available <= 0 || barHeight <= available / 2
    }

    /// When the block holding a picture and its heading is taller than the space it scrolls
    /// in, the heading goes first, so it is not left under the fold of the page.
    static func leadsWithHeading(heroHeight: CGFloat, available: CGFloat) -> Bool {
        available > 0 && heroHeight > available
    }

    init(size: CGSize, obstacles: [CGRect], canPair: Bool, minimumColumn: CGFloat,
         minimumPane: CGFloat = 320) {
        var area = CGRect(origin: .zero, size: size)
        var divider: CGRect?
        for obstacle in obstacles {
            let cut = area.intersection(obstacle)
            guard !cut.isEmpty else { continue }
            if cut.width == area.width, cut.minY - area.minY >= minimumPane,
               area.maxY - cut.maxY >= minimumPane {
                upper = CGRect(x: area.minX, y: area.minY, width: area.width, height: cut.minY - area.minY)
                area = CGRect(x: area.minX, y: cut.maxY, width: area.width, height: area.maxY - cut.maxY)
                continue
            }
            if cut.height == area.height, cut.minX > area.minX, cut.maxX < area.maxX {
                divider = cut
                continue
            }
            // Keep the largest clear rectangle. For a horizontal fold prefer
            // the lower surface when both halves have the same usable height.
            let candidates = [
                CGRect(x: area.minX, y: cut.maxY, width: area.width, height: area.maxY - cut.maxY),
                CGRect(x: area.minX, y: area.minY, width: area.width, height: cut.minY - area.minY),
                CGRect(x: area.minX, y: area.minY, width: cut.minX - area.minX, height: area.height),
                CGRect(x: cut.maxX, y: area.minY, width: area.maxX - cut.maxX, height: area.height)
            ]
            if let best = candidates.filter({ !$0.isEmpty }).max(by: { $0.width * $0.height < $1.width * $1.height }) {
                area = best
            }
        }
        divided = divider != nil
        let gap = divider ?? CGRect(x: area.midX - 8, y: area.minY, width: 16, height: area.height)
        let left = CGRect(x: area.minX, y: area.minY, width: max(0, gap.minX - area.minX), height: area.height)
        let right = CGRect(x: gap.maxX, y: area.minY, width: max(0, area.maxX - gap.maxX), height: area.height)
        if canPair && upper == nil && min(left.width, right.width) >= minimumColumn {
            bounds = area
            columns = [left, right]
        } else {
            bounds = divider == nil ? area : (right.width >= left.width ? right : left)
            columns = []
        }
    }
}
