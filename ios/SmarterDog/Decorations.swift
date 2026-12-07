import SwiftUI

/// Sitting dog plus the wordmark. The mark is a template, so it follows `TextPrimary`.
struct DogWordmark: View {
    var body: some View {
        HStack(spacing: AppSpace.s1) {
            Image("DogMark")
                .renderingMode(.template)
                .resizable()
                .scaledToFit()
                .frame(width: AppSpace.s4, height: AppSpace.s4)
                .foregroundStyle(AppColor.textPrimary)
                .accessibilityHidden(true)
            Text("Smarter Dog")
                .appHeading(.headline)
                .foregroundStyle(AppColor.textPrimary)
        }
    }
}

/// Paint and a brush stroke, used as one small accent under a compact header.
/// Not a button, and not a highlight behind body text.
struct WordmarkAccent: View {
    var body: some View {
        ZStack {
            Image("HighlightBlob")
                .resizable()
                .scaledToFit()
                .frame(width: 96, height: AppSpace.s4)
                .rotationEffect(.degrees(-2))
            Image("HighlightSwoosh")
                .resizable()
                .scaledToFit()
                .frame(width: 80, height: AppSpace.s2)
        }
        .accessibilityHidden(true)
        .frame(width: 96, height: AppSpace.s4, alignment: .leading)
    }
}

/// The hand-painted underline from the poster, under one word of a Poppins title.
struct HighlightedWord: View {
    let text: String
    /// How much of the underline is drawn, from 0 to 1, left to right. 1 everywhere except the booked
    /// moment, which draws it in. The word itself is always fully there.
    var drawn: CGFloat = 1
    @ScaledMetric(relativeTo: .largeTitle) private var stroke: CGFloat = 8

    var body: some View {
        Text(text)
            .background(alignment: .bottom) {
                Image("HighlightUnderline")
                    .resizable()
                    .frame(height: stroke)
                    .mask(alignment: .leading) {
                        Rectangle().scaleEffect(x: max(drawn, 0.001), y: 1, anchor: .leading)
                    }
                    .offset(y: stroke * 0.35)
                    .accessibilityHidden(true)
            }
    }
}

/// Round illustrated icons: ink on a raised circle, 64pt. A drawn service set
/// can reuse this. The waiting screen uses it for the paw until then.
struct IconCircle: View {
    let systemName: String

    var body: some View {
        Image(systemName: systemName)
            .font(.title2)
            .foregroundStyle(AppColor.textPrimary)
            .frame(width: AppSpace.s8, height: AppSpace.s8)
            .background(AppColor.surfaceRaised, in: Circle())
            .overlay(Circle().strokeBorder(AppColor.separator, lineWidth: 1))
            .accessibilityHidden(true)
    }
}

/// The flyer's segmented stripe: nine rounded segments, two yellow, one navy.
/// Decoration only. 7pt across the top of a screen, 12pt on a hero screen.
/// Never inside content.
struct BrandStripe: View {
    var height: CGFloat = 7

    private let segments: [(weight: CGFloat, colour: Color)] = [
        (1, AppColor.accentBlue), (2.1, AppColor.accentBlue), (1, AppColor.actionYellow),
        (1, AppColor.accentBlue), (1, AppColor.dashNavy), (2.1, AppColor.accentBlue),
        (1, AppColor.accentBlue), (1, AppColor.accentBlue), (1, AppColor.actionYellow),
    ]

    var body: some View {
        GeometryReader { proxy in
            let gaps = CGFloat(segments.count - 1) * 4
            // SwiftUI's first layout pass can offer no width at all. Without the floor the
            // widths go negative and SwiftUI logs "Invalid frame dimension".
            let usable = max(0, proxy.size.width - gaps)
            let unit = usable / segments.reduce(0) { $0 + $1.weight }
            HStack(spacing: 4) {
                ForEach(segments.indices, id: \.self) { index in
                    RoundedRectangle(cornerRadius: 3, style: .continuous)
                        .fill(segments[index].colour)
                        .frame(width: unit * segments[index].weight)
                }
            }
        }
        .frame(height: height)
        .accessibilityHidden(true)
    }
}

/// The top of the staff screens: the dog mark at the left, then the flyer stripe filling the
/// rest of the row (its nine segments shrink to fit). The mark is a template, so it follows
/// `TextPrimary`, and it is decoration, so VoiceOver skips it. Customer screens keep the
/// plain full-width `BrandStripe`.
struct StaffBrandBar: View {
    var stripeHeight: CGFloat = 7
    /// Tall enough to read as the salon's mark, narrow enough to leave the stripe its length.
    private let markHeight: CGFloat = 28

    var body: some View {
        HStack(spacing: AppSpace.s1_5) {
            Image("DogMark")
                .renderingMode(.template)
                .resizable()
                .scaledToFit()
                .frame(height: markHeight)
                .foregroundStyle(AppColor.textPrimary)
                .accessibilityHidden(true)
            BrandStripe(height: stripeHeight)
        }
    }
}

/// Poppins Black hero title, tight tracking. Heroes only.
struct HeroTitle: View {
    let text: String

    var body: some View {
        Text(text)
            .appHero()
            .foregroundStyle(AppColor.textPrimary)
            .fixedSize(horizontal: false, vertical: true)
            .accessibilityAddTraits(.isHeader)
    }
}

/// One handwritten line in Caveat Bold, brand blue, tilted about 3 degrees.
/// Hidden from VoiceOver on purpose: it never carries information.
struct HandwrittenLine: View {
    let text: String

    var body: some View {
        Text(text)
            .font(AppFont.caveatBold(relativeTo: .title2, size: 28))
            .foregroundStyle(AppColor.accentBlueDeep)
            .rotationEffect(.degrees(-3), anchor: .leading)
            .accessibilityHidden(true)
    }
}

/// A service mascot in a circle with the white ring and soft shadow from the
/// style board. Decoration: it sits beside a service name, so VoiceOver skips it.
/// The artwork is 250px, sharp up to about 80pt.
struct MascotCircle: View {
    let assetName: String
    var size: CGFloat = AppSpace.s6

    var body: some View {
        Image(assetName)
            .resizable()
            .scaledToFill()
            .frame(width: size, height: size)
            .clipShape(Circle())
            .overlay(Circle().strokeBorder(AppColor.polaroidMount, lineWidth: max(2, size / 16)))
            .appCardShadow()
            .accessibilityHidden(true)
    }
}
