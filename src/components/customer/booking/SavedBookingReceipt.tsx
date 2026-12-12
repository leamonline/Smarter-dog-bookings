import { useEffect, useRef, useState } from "react";
import { BOOKING_STATUS } from "../../../constants/salon";
import { buildTerminalSummary, receiptChangeGuidance, type SavedBooking } from "../../../engine/bookingReceipt";
import { outstandingDeposits } from "../../../engine/deposits";
import { useCustomerBookingWizard, type CustomerBookingWizardData } from "../../../supabase/hooks/useCustomerBookingWizard";
import { BookingTerminalScreen } from "./BookingTerminalScreen";
import type { BookedScreenProps } from "./BookedScreen";

function sameIds(expected: string[], actual: (string | null)[]) {
  const remaining = new Set(expected);
  if (remaining.size !== expected.length || actual.length !== expected.length) return false;
  return actual.every(id => typeof id === "string" && id.trim().length > 0 && remaining.delete(id));
}

async function readReceipt(
  reader: Pick<CustomerBookingWizardData, "listDepositStamps" | "getDepositSettings">,
  saved: SavedBooking,
) {
  const { bookingIds, dogIds } = saved;
  if (bookingIds.length === 0 || bookingIds.length !== dogIds.length) return null;
  const { rows, error } = await reader.listDepositStamps(bookingIds);
  if (error || !sameIds(bookingIds, rows.map(row => row.id))) return null;
  if (!sameIds(dogIds, rows.map(row => row.dogId))) return null;

  // A refresh may find a changed or cancelled appointment. Never combine
  // separate cards just because they happen to share a bank reference.
  const ordered = [...rows].sort((a, b) => a.slot.localeCompare(b.slot) || a.id.localeCompare(b.id));
  const first = ordered[0];
  const dogNames: string[] = [];
  for (const row of ordered) {
    if (!row.bookingDate || row.bookingDate !== first.bookingDate || !row.slot || !row.dog?.name.trim()) return null;
    if (rows.length > 1 && (!row.groupId || row.groupId !== first.groupId)) return null;
    if (row.status !== BOOKING_STATUS.BOOKED && row.status !== BOOKING_STATUS.RECONFIRMED) return null;
    dogNames.push(row.dog.name);
  }

  const deposits = outstandingDeposits(rows);
  if (!deposits) return null;
  const bank = deposits.length ? (await reader.getDepositSettings()).bank : null;
  const summary = buildTerminalSummary({ selectedDate: first.bookingDate, dropOffTime: first.slot, dogNames });
  return { deposits, bank, summary };
}

type ReceiptProps = Pick<BookedScreenProps, "onComplete"> &
  Partial<Pick<BookedScreenProps, "summary" | "hero" | "changeGuidance">> & { saved: SavedBooking };

export function SavedBookingReceipt({ saved, summary, hero, changeGuidance, onComplete }: ReceiptProps) {
  const reader = useCustomerBookingWizard();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Awaited<ReturnType<typeof readReceipt>> | undefined>();

  useEffect(() => {
    let current = true;
    void readReceipt(reader, saved).catch(() => null).then(value => {
      if (current) setResult(value);
    });
    return () => { current = false; };
  }, [reader, saved, attempt]);

  useEffect(() => {
    if (result !== undefined) headingRef.current?.focus();
  }, [result]);

  return (
    <BookingTerminalScreen
      kind="booked"
      headingRef={headingRef}
      hero={hero ?? { photoPath: null, serviceId: null }}
      deposits={result?.deposits ?? null}
      bank={result?.bank ?? null}
      checking={result === undefined}
      onRecheck={() => { setResult(undefined); setAttempt(n => n + 1); }}
      summary={summary ?? result?.summary ?? { dogNameStr: "", dateLabel: "", timeLabel: "" }}
      bookedIds={[...new Set(saved.bookingIds)]}
      changeGuidance={changeGuidance ?? receiptChangeGuidance(null, { allowCancellations: null })}
      onComplete={onComplete}
    />
  );
}
