import { useState } from "react";
import { IconTick, IconReopen } from "../../icons/index.jsx";
import { useToast } from "../../../contexts/ToastContext.jsx";
import { ConfirmDialog } from "../../shared/ConfirmDialog.jsx";
import { ConfirmDeleteModal } from "../ConfirmDeleteModal.jsx";
import { BOOKING_STATUS } from "../../../constants/salon";
import { announceFreedSpace } from "../../../hooks/waitlistIntents";

export function BookingActions({
  isEditing,
  editData,
  saving,
  booking,
  onSave,
  onCancelEdit,
  onAdd,
  onRemove,
  onUpdate,
  currentDateStr,
  onClose,
  onReschedule,
  autosaveStatus,
}) {
  const toast = useToast();
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [cancelCause, setCancelCause] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState(null);
  const [cancelSaving, setCancelSaving] = useState(false);

  if (isEditing) {
    return (
      <div className="px-5 py-3 flex flex-col gap-2 bg-white border-t border-slate-100">
        {/* Persistent, colour-coded autosave status (#297): always-mounted
            live region so screen readers hear it, with a tick on "Saved" and
            enough contrast not to be missed on small screens. */}
        <div role="status" aria-live="polite" className="flex justify-end min-h-[18px]">
          {autosaveStatus === "saving" && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
              <span className="w-2 h-2 rounded-full bg-slate-400 animate-pulse" aria-hidden="true" />
              Saving…
            </span>
          )}
          {autosaveStatus === "saved" && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-green-700">
              <IconTick size={13} colour="currentColor" />
              Saved
            </span>
          )}
        </div>
        <div className="flex gap-2.5">
        <button
          onClick={onCancelEdit}
          className="px-4 py-2 rounded-control border-[1.5px] border-slate-200 text-sm font-bold cursor-pointer font-inherit bg-white text-slate-600 transition-colors hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          onClick={onSave}
          disabled={!editData.slot || saving}
          className="ml-auto flex-1 max-w-[220px] py-2 px-5 rounded-full border-none text-sm font-bold cursor-pointer font-inherit flex items-center justify-center gap-1.5 transition-colors bg-action text-on-action hover:bg-brand-yellow-dark disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed"
        >
          <IconTick size={15} colour="currentColor" />{" "}
          {saving ? "Saving…" : "Save changes"}
        </button>
        </div>
      </div>
    );
  }

  const canSoftCancel = typeof onUpdate === "function" && booking?.status !== BOOKING_STATUS.CANCELLED;
  // Tell the shell a space opened so it can show who is waiting for the day.
  const announceFreed = () =>
    announceFreedSpace({ dateStr: currentDateStr, slot: booking?.slot || null, dogName: booking?.dogName || null });

  return (
    <div className="px-5 max-[400px]:px-3 pt-3 pb-3 bg-white border-t border-slate-100">
      <div className="flex gap-2 max-[400px]:flex-col">
        {onReschedule && (
          <button
            onClick={onReschedule}
            aria-label="Reschedule booking"
            className="flex-1 py-2.5 rounded-full border-[1.5px] border-slate-200 text-body font-bold text-brand-ink bg-white hover:bg-slate-50 active:bg-slate-100 cursor-pointer font-inherit flex items-center justify-center gap-1.5 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-1"
          >
            <IconReopen size={14} colour="#475569" />
            <span>Reschedule</span>
          </button>
        )}
        <button
          onClick={() => { setCancelCause(""); setCancelReason(""); setCancelError(null); setShowCancelConfirm(true); }}
          disabled={!canSoftCancel}
          aria-label="Cancel booking"
          className="flex-1 py-2.5 rounded-full border-[1.5px] border-rose-200 text-body font-bold text-rose-600 bg-white hover:bg-rose-50 active:bg-rose-100 cursor-pointer font-inherit flex items-center justify-center gap-1.5 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="8" cy="8" r="6" />
            <line x1="5" y1="5" x2="11" y2="11" />
            <line x1="11" y1="5" x2="5" y2="11" />
          </svg>
          <span>Cancel</span>
        </button>
      </div>
      {/* Delete destroys the record; Cancel (above) is the everyday action.
          Kept deliberately quiet and separated so a hurried tap aimed at
          Cancel can't land here — the confirm dialog is the second net. */}
      <div className="mt-3 pt-2 border-t border-slate-100 flex justify-center">
        <button
          onClick={() => setShowDeleteConfirm(true)}
          aria-label="Delete booking permanently"
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border-none bg-transparent text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 active:bg-rose-100 cursor-pointer font-inherit transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-1"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
          </svg>
          <span>Delete booking</span>
        </button>
      </div>

      {showCancelConfirm && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={<>
            <span>The booking stays on file. If the customer asked to cancel and it is the day of the appointment, it is recorded as a no-show. Salon cancellations never count.</span>
            <label className="block mt-3">Who requested the cancellation?
              <select value={cancelCause} onChange={(e) => setCancelCause(e.target.value)}>
                <option value="">Choose…</option><option value="customer">Customer</option><option value="salon">Salon</option>
              </select>
            </label>
            <label className="block mt-2">Cancellation reason
              <input value={cancelReason} maxLength={500} onChange={(e) => setCancelReason(e.target.value)} />
            </label>
            {cancelError && <span role="alert">{cancelError}</span>}
          </>}
          pending={cancelSaving}
          confirmLabel="Yes, cancel it"
          cancelLabel="Keep booking"
          variant="danger"
          onConfirm={async () => {
            if (!cancelCause || !cancelReason.trim()) { setCancelError("Choose who requested it and give a reason."); return; }
            setCancelSaving(true);
            const previousStatus = booking.status || BOOKING_STATUS.BOOKED;
            try {
            if (canSoftCancel) {
              const result = await onUpdate(
                { ...booking, status: BOOKING_STATUS.CANCELLED, cancelReason: cancelReason.trim(), _cancellationCause: cancelCause },
                currentDateStr,
                currentDateStr,
              );
              setCancelSaving(false);
              if (!result || result.success === false) { setCancelError("Couldn’t cancel this booking. Please try again."); return; }
              setShowCancelConfirm(false);
              toast.show(
                "Booking cancelled — you can undo",
                "success",
                () =>
                  onUpdate(
                    { ...booking, status: previousStatus },
                    currentDateStr,
                    currentDateStr,
                  ),
              );
              onClose();
              announceFreed();
            } else {
              const result = await onRemove(booking.id);
              if (result !== false) {
                toast.show(
                  "Booking cancelled — you can undo",
                  "success",
                  onAdd ? () => onAdd(booking) : undefined,
                );
                onClose();
                announceFreed();
              }
            }
            } catch { setCancelError("Couldn’t cancel this booking. Please try again."); }
            finally { setCancelSaving(false); }
          }}
          onCancel={() => setShowCancelConfirm(false)}
        />
      )}

      {showDeleteConfirm && (
        <ConfirmDeleteModal
          title="Delete this booking?"
          message={
            <>
              This permanently removes the booking from your records. Use{" "}
              <strong>Cancel</strong> instead if you want to keep it on file.
            </>
          }
          cascadeWarning="This can't be undone."
          confirmLabel="Delete booking"
          onConfirm={async () => {
            const result = await onRemove(booking.id);
            const failed =
              result === false ||
              result?.success === false ||
              result?.ok === false;
            if (failed) {
              toast.show(
                result?.error || "Couldn't delete that — give it another go?",
                "error",
              );
              return;
            }
            setShowDeleteConfirm(false);
            toast.show("Booking deleted — it's gone", "success");
            onClose();
            if (booking?.status !== BOOKING_STATUS.CANCELLED && booking?.status !== BOOKING_STATUS.NO_SHOW) {
              announceFreed();
            }
          }}
          onClose={() => setShowDeleteConfirm(false)}
        />
      )}
    </div>
  );
}
