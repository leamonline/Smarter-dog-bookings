import { X } from "lucide-react";
import { Button, IconButton, PageHeaderSegmented } from "../../../ui/index.js";

// The two tabs own their scrolling differently, on purpose.
//
// Appointment is a self-contained pane: it pins its own date strip and
// draft-offer footer and scrolls the slot list between them. Giving its frame
// a scrollbar too would stack two scrollers and push "Insert into reply" below
// the fold.
//
// Customer is a plain document, so its frame is the scroller.
const BOOKING_BODY_CLASS = "flex min-h-0 flex-1 flex-col overflow-hidden";
const CUSTOMER_BODY_CLASS = "min-h-0 flex-1 overflow-y-auto overscroll-contain";

const TABS = [
  { value: "booking", label: "Appointment" },
  { value: "customer", label: "Customer" },
];

/**
 * The workspace's third pane, docked at 1440px and a slide-over below it:
 * the customer's name and dog, a Close button, then Appointment and Customer
 * tabs. It opens on whichever one staff tapped.
 *
 * An appointment suggestion is advisory only. It shows a line under the tabs
 * and never switches tab. Dismissal is held by the caller for the session.
 */
export function BookingCustomerPane({
  title = "",
  subtitle = "",
  expandedSection = "customer",
  bookingSuggested = false,
  suggestionDismissed = false,
  onExpand,
  onDismissSuggestion,
  onClose,
  bookingPane,
  customerPane,
}) {
  const showSuggestion = bookingSuggested && !suggestionDismissed;
  const bookingOpen = expandedSection === "booking";

  const suggestion = showSuggestion ? (
    <div className="mt-2 flex items-center gap-2">
      <p className="min-w-0 flex-1 text-xs font-semibold text-brand-ink">
        The customer may want an appointment.
      </p>
      <Button variant="quiet" size="sm" className="min-h-11 min-w-11" onClick={onDismissSuggestion} aria-label="Dismiss appointment suggestion">
        Dismiss
      </Button>
    </div>
  ) : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      <div className="shrink-0 border-b border-slate-200 px-4 py-1.5 sm:py-3">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1 pt-1">
            <h2 id="inbox-context-title" className="truncate font-display text-lg font-bold leading-tight text-brand-ink">
              {title || "Customer"}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 truncate text-sm text-ink-muted">{subtitle}</p>
            ) : null}
          </div>
          {onClose ? (
            // Docked at 1440px the pane is part of the layout, so there is
            // nothing to close.
            <IconButton label="Close panel" variant="ghost" onClick={onClose} className="min-h-12 min-w-12 shrink-0 wide:hidden">
              <X aria-hidden="true" size={18} />
            </IconButton>
          ) : null}
        </div>
        <PageHeaderSegmented
          ariaLabel="Panel view"
          className="mt-1 sm:mt-3 w-full h-auto! [&>button]:flex-1 [&>button]:min-h-11 [&>button]:px-1"
          value={bookingOpen ? "booking" : "customer"}
          onChange={(value) => onExpand?.(value)}
          options={TABS}
        />
        {bookingOpen && suggestion}
      </div>

      {bookingOpen ? (
        <div id="inbox-context-booking" role="region" aria-label="Appointment" className={BOOKING_BODY_CLASS}>
          {bookingPane}
        </div>
      ) : (
        <div id="inbox-context-customer" role="region" aria-label="Customer" className={CUSTOMER_BODY_CLASS}>
          {suggestion && <div className="px-4">{suggestion}</div>}
          {customerPane}
        </div>
      )}
    </div>
  );
}
