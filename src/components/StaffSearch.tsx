import { useDialogViewport } from "../hooks/useDialogViewport.js";
import { useRef, useState } from "react";
import { useStaffRecents, useStaffSearch } from "../hooks/useStaffSearch";
import type { StaffAppData } from "../hooks/useStaffAppData";
import type { Booking } from "../types";
import { AccessibleModal } from "./ui/AccessibleModal";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";

interface Props {
  open: boolean;
  onClose: () => void;
  data: StaffAppData;
  isOnline: boolean;
  selectedDogId: string | null;
  selectedHumanId: string | null;
  selectedBooking: Booking | null;
  onOpenDog: (id: string) => void;
  onOpenHuman: (id: string) => void;
  onOpenRemoteBooking: (id: string, date: string) => void;
  onOpenBooking: (id: string, booking: Booking) => void;
}

// Keep only the recent IDs in the authenticated shell. Closing the dialog
// drops the search string, results and outstanding requests.
export function StaffSearch(props: Props) {
  const recent = useStaffRecents(props.selectedDogId, props.selectedHumanId, props.selectedBooking?.id?.toString());
  return props.open ? <SearchDialog {...props} recent={recent} /> : null;
}

function SearchDialog({ data, isOnline, onClose, onOpenDog, onOpenHuman, onOpenBooking, onOpenRemoteBooking, recent }:
  Props & { recent: ReturnType<typeof useStaffRecents> }) {
  const overlayRef = useRef<HTMLDivElement>(null);
  useDialogViewport(overlayRef);
  const [query, setQuery] = useState("");
  const term = query.trim();
  const { items, busy, failed } = useStaffSearch(data, isOnline, term, recent);
  function choose(item: typeof items[number]) {
    onClose();
    if (item.kind === "Dog") onOpenDog(item.id);
    if (item.kind === "Customer") onOpenHuman(item.id);
    if (item.booking) onOpenBooking(item.booking.id, item.booking);
    if (item.remoteDate) onOpenRemoteBooking(item.id, item.remoteDate);
  }
  return (
    <AccessibleModal overlayRef={overlayRef} onClose={onClose} titleId="staff-search-title"
      className="flex max-h-full w-full max-w-xl flex-col overflow-hidden rounded-modal bg-white shadow-modal-shell"
      overlayClassName="staff-search-overlay flex items-start justify-center">
      <div className="shrink-0 space-y-3 border-b border-slate-200 p-4">
        <div className="flex items-center justify-between">
          <h2 id="staff-search-title" className="text-lg font-bold text-ink">Search</h2>
          <Button variant="quiet" onClick={onClose}>Close</Button>
        </div>
        <Input type="search" autoFocus autoComplete="off" maxLength={90}
          aria-label="Search dogs, customers, phone numbers and bookings"
          placeholder="Dog, customer, phone or booking date"
          value={query} onChange={event => setQuery(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing && items.length) choose(items[0]);
          }} />
      </div>
      <div className="min-h-0 overflow-y-auto overscroll-contain p-3">
        <h3 className="px-2 pb-2 text-sm font-semibold text-slate-600">{term ? "Results" : "Recently viewed"}</h3>
        <div role="status" className="px-2 text-sm text-slate-600">
          {busy ? "Searching…" : failed ? "Couldn’t complete the search. Showing loaded records only."
            : !items.length ? (term ? "No matches found." : "Open a dog, customer or booking to see it here.") : null}
        </div>
        {items.map(item => (
          <Button key={item.kind + item.id} variant="quiet" aria-label={[item.title, item.subtitle, item.kind].filter(Boolean).join(" ")} className="w-full text-left" onMouseDown={event => event.preventDefault()} onClick={() => choose(item)}>
            <span className="min-w-0 flex-1 whitespace-normal break-words">
              <span className="block text-ink">{item.title}</span>
              <span className="block font-normal text-slate-600">{item.subtitle}</span>
            </span>
            <span className="text-sm text-slate-600">{item.kind}</span>
          </Button>
        ))}
      </div>
    </AccessibleModal>
  );
}
