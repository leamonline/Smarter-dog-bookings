// Barrel for shared UI primitives.
// New + touched code should import from here: `import { Button, Card } from "../ui"`.

// New primitives
export { Button } from "./Button.jsx";
export { IconButton } from "./IconButton.jsx";
// A pill that is on or off (aria-pressed), and one row of a menu (role="menuitem").
export { ToggleChip } from "./ToggleChip.jsx";
export { MenuItem } from "./MenuItem.jsx";
// One choice from a few, with a sliding thumb (radio inputs underneath).
export { SegmentedControl } from "./SegmentedControl.jsx";
// Rows on one card with hairlines: plain, pressable or a link.
export { ListGroup, ListRow } from "./ListRow.jsx";
export { Card, CardStripe } from "./Card.jsx";
export { Badge } from "./Badge.jsx";
// Form controls. Wrap a control in <Field> for its label, hint and error.
export { Field } from "./Field.jsx";
export { Input } from "./Input.jsx";
export { Textarea } from "./Textarea.jsx";
export { Select } from "./Select.jsx";
export { SectionLabel } from "./SectionLabel.jsx";
export { MetricBar } from "./MetricBar.jsx";
export { EmptyState } from "./EmptyState.jsx";
export { Spinner } from "./Spinner.jsx";
export { StatusPill } from "./StatusPill.jsx";
// Booking status (Booked → Completed). Distinct from StatusPill, which renders
// WhatsApp conversation state.
export { BookingStatusBadge, resolveDayStatus } from "./BookingStatusBadge";
export { SafetyAlertChip } from "./SafetyAlertChip.jsx";
// Flyer visual language (docs/plans/active/2026-11-22-flyer-visual-language.md):
// the segmented stripe, the yellow swash and the service mascots. Decorative only.
export { BrandStripe } from "./BrandStripe.jsx";
export { ScribbleUnderline } from "./ScribbleUnderline.jsx";
export { ServiceMascot, SERVICE_MASCOTS } from "./ServiceMascot.jsx";
// Dialogs. AccessibleModal owns behaviour (focus trap, Escape, scroll lock, stacking);
// ModalShell adds the chrome (accent bar, pinned header/footer, mobile sheet).
export { AccessibleModal } from "./AccessibleModal";
export { ModalShell } from "./ModalShell.jsx";
// A short titled task: bottom sheet on a phone, centred box from 640px.
export { Sheet } from "./Sheet.jsx";
export { ProfileLoading, ProfileUnavailable } from "./ProfileStates.jsx";
// One dog on the day list: fixed header, drawer as children. Data in, no hooks.
export { DayCard } from "./DayCard.jsx";
export { StackPile } from "./StackPile.jsx";
export {
  PageHeader,
  PageHeaderSearch,
  PageHeaderAction,
  PageHeaderPill,
  PageHeaderSegmented,
} from "./PageHeader.jsx";

// Existing primitives reused as-is
export { SizeDot } from "./SizeDot.jsx";
export { SizeTag } from "./SizeTag.jsx";
export { LoadingSpinner } from "./LoadingSpinner.jsx";
export { ErrorBanner } from "./ErrorBanner.jsx";
export { InlineError } from "./InlineError.jsx";
export {
  SkeletonBlock,
  ListSkeleton,
  CardGridSkeleton,
  ThreadSkeleton,
  SkeletonText,
  SkeletonCircle,
  SkeletonKpiRow,
  SkeletonChart,
  LoadingBlock,
} from "./Skeleton.jsx";
