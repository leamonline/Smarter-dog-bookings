import { useInboxDiaryData, WINDOW_PAD_DAYS } from "../../supabase/hooks/useInboxDiaryData";
import { londonNowParts } from "../../engine/londonTime";
import { nextAppointment } from "./new-booking/nextAppointment";
import { rebookDraft } from "../../engine/rebookDraft";
import { useEffect, useMemo, useRef, useState } from "react";
import { SIZE_THEME, SIZE_FALLBACK, isActiveBooking } from "../../constants/index";
import { buildSlotGrid } from "../../engine/slotGrid";
import { DrawerShell } from "../shared/DrawerShell";
import { canBookSlot, isCapacityRejection } from "../../engine/capacity";
import { toDateStr } from "../../supabase/transforms";
import { titleCase, isDateOpen } from "./new-booking/helpers.js";
import { DogSearchSection } from "./new-booking/DogSearchSection.jsx";
import { BookingFormFields } from "./new-booking/BookingFormFields.jsx";
import { CapacityOverrideDialog } from "../booking/CapacityOverrideDialog.jsx";
import { BookingActions } from "./new-booking/BookingActions.jsx";
import { NotifyRecipientsDialog } from "./new-booking/NotifyRecipientsDialog.jsx";
import { BookingConfirmationSection } from "./new-booking/BookingConfirmationSection.jsx";
import { ConfirmDialog } from "../shared/ConfirmDialog.jsx";
import { fetchTrustedContactsForHuman } from "../../supabase/hooks/humans/useTrustedContacts";
import { useConfirmationContact } from "../../supabase/hooks/useBookingConfirmation";
import { confirmationChoiceAvailable, preferredConfirmationService } from "../../engine/bookingConfirmation";
import { BookingReceipt } from "./new-booking/BookingReceipt.jsx";

// A dog whose record carries no size must have one CHOSEN, never assumed.
// bookings.size drives both the capacity engine and validate_booking_capacity,
// so a fabricated "small" silently under-counts an actually-large dog's seats
// (issue #683). Returns null when nobody has decided yet; saving is blocked
// until they have.
function entrySize(entry) {
  return entry?.dog?.size || entry?.chosenSize || null;
}

// ─── main modal ─────────────────────────────────────────────────────────────

export function NewBookingModal({
  onClose,
  onAdd,
  // Booking flow: re-open a fresh booking pre-filled with the same owner after a
  // successful save, so a second date (e.g. another dog another day) for a new
  // customer doesn't start from a cold search.
  onBookAnother,
  onRebook,
  dailyDogCap,
  dogs,
  humans,
  dogsByHumanId,
  ensureDogsForHumans,
  bookingsByDate: calendarBookings,
  dayOpenState: calendarOpen,
  daySettings: calendarSettings,
  onOpenAddDog,
  // Brand-new customer: opens the guided New Client wizard. No draft is
  // captured — the wizard replaces the whole booking flow, so there's
  // nothing to park and resume (unlike the "+ New Dog" path).
  onOpenNewClient,
  initialDateStr,
  initialSlot,
  initialHumanId,
  // "Book again" prefill: drop straight to a chosen dog + service so staff
  // don't have to re-search. initialDogId resolves to a dog entry; service
  // and addons seed that entry.
  initialDogId,
  // "Book from Inbox" prefill: one or more dogs, each with its service.
  initialDogs,
  // Resume prefill: dog entries (existing selections + any newly-created dog)
  // restored when the wizard re-opens after staff stepped out to add a
  // dog/human mid-booking. Carries full dog objects, so no map lookup is needed.
  initialEntries,
  initialConfirmationChannel,
  initialService,
  initialAddons,
  // When true, saveBooking skips the over-capacity ConfirmDialog and
  // stamps staff_capacity_override on every booking object from the
  // first attempt. Set by the day-view's time-click flow, which has
  // already shown its own override confirm dialog upstream.
  initialStaffCapacityOverride = false,
  // Book from Inbox: the WhatsApp conversation this booking came from. Saved
  // on each booking so the chat can show a staff note and the booking links
  // back to the chat. Ignored if staff switch to another customer's dogs.
  sourceConversationId,
  // The chat's customer. Only their dogs are linked to the chat; it does not
  // follow initialHumanId, which a park/resume can move to someone else.
  sourceHumanId,
  sourceMessageText,
  ownerName,
  onSearchDogs,
  isSearchingDogs,
  draftPick,
  onDraftTargetChange,
  configPricing,
}) {

  const [finderCentre, setFinderCentre] = useState(null);
  const diary = useInboxDiaryData(finderCentre);
  // Only a complete read can extend the current week. Sample mode uses
  // the same date window with the calendar's synthetic rows and settings.
  const diaryReady = finderCentre && !diary.loading && !diary.failed;
  const searchDates = diaryReady ? diary.daySettings : {};
  const daySettings = { ...searchDates, ...calendarSettings };
  const dayOpenState = { ...calendarOpen };
  for (const [date, settings] of Object.entries(daySettings)) {
    if (settings.isOpen != null) dayOpenState[date] ??= settings.isOpen;
  }
  const bookingsByDate = { ...(diaryReady && diary.bookingsByDate), ...calendarBookings };
  const [dogQuery, setDogQuery] = useState(() => {
    if (initialHumanId) {
      const humansList = humans ? Object.values(humans) : [];
      const owner = humansList.find((h) => h?.id === initialHumanId);
      if (owner) {
        return owner.fullName || `${owner.name || ""} ${owner.surname || ""}`.trim() || "";
      }
    }
    return ownerName || "";
  });
  const [dogEntries, setDogEntries] = useState([]); // { dog, humanKey, service }
  const [selectedHumanKey, setSelectedHumanKey] = useState("");
  const [addingAnotherDog, setAddingAnotherDog] = useState(false);
  const [selectedDateStr, setSelectedDateStr] = useState(initialDateStr || "");
  const [selectedSlot, setSelectedSlot] = useState(initialSlot || "");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const savingRef = useRef(false);
  const [recurringWeeks, setRecurringWeeks] = useState(0);
  // Past-date booking confirmation. Set when handleConfirm runs against a
  // date earlier than today; the actual save happens inside the confirm
  // dialog's accept handler. Avoids accidental back-dated bookings while
  // still letting staff log historical records when they need to.
  const [pendingPastConfirm, setPendingPastConfirm] = useState(false);
  const [pendingCapacityOverride, setPendingCapacityOverride] = useState(null);
  // shape: { reason: string, targetDateStr: string }

  // Notification-recipient picker. Shown at confirm time when the dog's owner
  // has trusted humans (owner pre-ticked, trusted opt-in). The chosen ids ride
  // into each booking via notifyHumanIdsRef so buildBookingsForOverride reads
  // them synchronously — component state would lag a tick behind the save.
  const [pendingNotifyPicker, setPendingNotifyPicker] = useState(null);
  const [ownerTrusted, setOwnerTrusted] = useState([]);
  const notifyHumanIdsRef = useRef(null);

  // The visible inline choice is carried through every save/override path.
  // Delivery eligibility remains server-owned and is checked when sending.
  const [confirmationChannel, setConfirmationChannel] = useState(
    ["auto", "whatsapp", "sms", "email", "none"].includes(initialConfirmationChannel)
      ? initialConfirmationChannel
      : "auto",
  );

  // When the modal opens from a WhatsApp message the humans map may not
  // have hydrated yet, so dogQuery falls back to the conversation's
  // displayName (`ownerName`). Once humans loads with the matching
  // record, upgrade dogQuery to the canonical owner name — but only
  // while we're still showing the fallback (or nothing). If the user
  // has typed anything different, treat that as intent and don't stomp.
  const prefilledOwnerRef = useRef(false);
  useEffect(() => {
    if (prefilledOwnerRef.current) return;
    if (!initialHumanId) return;
    if (dogEntries.length > 0) {
      prefilledOwnerRef.current = true;
      return;
    }
    // Only upgrade from the initial fallback ("" or ownerName).
    const fallback = ownerName || "";
    if (dogQuery && dogQuery !== fallback) {
      prefilledOwnerRef.current = true;
      return;
    }
    const owner = Object.values(humans || {}).find((h) => h?.id === initialHumanId);
    if (!owner) return;
    const resolved = owner.fullName || `${owner.name || ""} ${owner.surname || ""}`.trim();
    if (resolved && resolved !== dogQuery) {
      setDogQuery(resolved);
    }
    prefilledOwnerRef.current = true;
  }, [humans, initialHumanId, dogEntries.length, dogQuery, ownerName]);

  // "Book again" and "Book from Inbox" prefill. Make sure the owner's dogs
  // are loaded (a chosen dog may sit past the paginated window), then seed
  // one entry per chosen dog with its service + addons once the dogs are in
  // the map. "Book again" passes a single initialDogId; the inbox passes
  // initialDogs ([{ dogId, service, addons }]) for one or more dogs.
  const prefillDogs = useMemo(() => {
    if (Array.isArray(initialDogs) && initialDogs.length > 0) {
      return initialDogs.filter((entry) => entry?.dogId);
    }
    if (initialDogId) {
      return [{ dogId: initialDogId, service: initialService, addons: initialAddons }];
    }
    return [];
  }, [initialDogs, initialDogId, initialService, initialAddons]);

  useEffect(() => {
    if (prefillDogs.length > 0 && initialHumanId && ensureDogsForHumans) {
      ensureDogsForHumans([initialHumanId]);
    }
  }, [prefillDogs.length, initialHumanId, ensureDogsForHumans]);

  const prefilledDogRef = useRef(false);
  useEffect(() => {
    if (prefilledDogRef.current || prefillDogs.length === 0) return;
    if (dogEntries.length > 0) {
      prefilledDogRef.current = true;
      return;
    }
    const ownerDogs = initialHumanId ? dogsByHumanId?.[initialHumanId] : null;
    const allDogs = Object.values(dogs || {});
    const resolved = prefillDogs.map((entry) => ({
      entry,
      dog:
        ownerDogs?.find((d) => d.id === entry.dogId) ||
        allDogs.find((d) => d.id === entry.dogId) ||
        null,
    }));
    // Wait until every chosen dog is loaded — unless the owner's full list
    // has arrived, in which case a missing dog is genuinely gone (archived
    // since) and the rest are seeded rather than leaving the drawer empty.
    if (resolved.some(({ dog }) => !dog) && !ownerDogs) return;
    const found = resolved.filter(({ dog }) => dog);
    if (found.length === 0) return;
    const humanKey = found[0].dog.humanId || found[0].dog._humanId || "";
    setDogEntries(
      found.map(({ dog, entry }) => ({
        dog,
        humanKey: dog.humanId || dog._humanId || humanKey,
        service: entry.service || "full-groom",
        addons: entry.addons || [],
      })),
    );
    setSelectedHumanKey(humanKey);
    setDogQuery(found[found.length - 1].dog.name);
    prefilledDogRef.current = true;
  }, [
    prefillDogs,
    initialHumanId,
    dogs,
    dogsByHumanId,
    dogEntries.length,
  ]);

  // Resume prefill. When staff parked a booking to create a dog/human, App
  // re-opens the wizard with the preserved (and newly-created) dog entries.
  // We hydrate straight from the passed dog objects — no map lookup or timing
  // dance like initialDogId needs — so the dog they just created is selected
  // immediately and their date/slot (above) come back with it.
  const prefilledEntriesRef = useRef(false);
  useEffect(() => {
    if (prefilledEntriesRef.current) return;
    if (!initialEntries || initialEntries.length === 0) return;
    if (dogEntries.length > 0) {
      prefilledEntriesRef.current = true;
      return;
    }
    const hydrated = initialEntries
      .filter((e) => e?.dog?.id)
      .map((e) => ({
        dog: e.dog,
        humanKey: e.humanKey || e.dog.humanId || "",
        service: e.service || "full-groom",
        addons: e.addons || [],
      }));
    if (hydrated.length === 0) return;
    setDogEntries(hydrated);
    setSelectedHumanKey(hydrated[0].humanKey);
    setDogQuery(hydrated[hydrated.length - 1].dog.name);
    prefilledEntriesRef.current = true;
  }, [initialEntries, dogEntries.length]);

  // Live calendar link. While the drawer is open, App relays day-view slot
  // picks as { dateStr, slot, nonce }. Apply them exactly like an in-drawer
  // pick — date-only picks clear the slot (same as handleSelectDate). The
  // nonce makes re-clicking the same slot after manual changes re-apply.
  useEffect(() => {
    if (!draftPick?.dateStr) return;
    setSelectedDateStr(draftPick.dateStr);
    setSelectedSlot(draftPick.slot || "");
    setError("");
  }, [draftPick]);

  // Report the draft's true target up to App so the day view's "Booking
  // here" chip tracks the drawer's REAL selection — including in-drawer
  // picks and prefilled opens — not just calendar-originated picks. The
  // ref guard keeps this loop-proof even if a future caller passes an
  // inline (unstable) callback.
  const lastReportedTargetRef = useRef("");
  useEffect(() => {
    if (!onDraftTargetChange) return;
    const key = selectedDateStr && selectedSlot ? `${selectedDateStr}|${selectedSlot}` : "";
    if (key === lastReportedTargetRef.current) return;
    lastReportedTargetRef.current = key;
    onDraftTargetChange(
      selectedDateStr && selectedSlot
        ? { dateStr: selectedDateStr, slot: selectedSlot }
        : null,
    );
  }, [selectedDateStr, selectedSlot, onDraftTargetChange]);

  const hasDogs = dogEntries.length > 0;
  // Owner UUID of the booking's dogs. `_humanId` is the stable owner FK on
  // every dog object; all dogs in one booking share the same owner. Used to
  // load the owner's full dog list for the "add another dog" picker, which
  // can't rely on the paginated `dogs` map containing siblings.
  const selectedHumanId = dogEntries[0]?.dog?._humanId || null;
  const selectedOwner = Object.values(humans || {}).find((human) => human?.id === selectedHumanId);
  const contactState = useConfirmationContact(selectedHumanId, selectedOwner ? {
    phone: selectedOwner.phone || null, whatsapp: selectedOwner.whatsapp === true,
    email: selectedOwner.email || null, whatsappOptedOut: selectedOwner.whatsappOptedOut === true,
    smsOptedOut: selectedOwner.smsOptedOut === true, emailOptedOut: selectedOwner.emailOptedOut === true,
  } : null);
  const explicitChannel = confirmationChannel === "whatsapp" || confirmationChannel === "sms" || confirmationChannel === "email";
  // Only an unknown preference (loading or failed read) holds the automatic
  // choice. An owner nobody can reach does not: the recipient picker comes
  // after this, and a trusted contact chosen there is still confirmed.
  const preferenceUnavailable = confirmationChannel === "auto" && (contactState.loading || contactState.error);
  // Block a forced channel once this owner's record shows it cannot be used,
  // and while that record is still loading so staff do not save blind.
  const explicitUnavailable = explicitChannel && (
    contactState.loading || (contactState.contact && !confirmationChoiceAvailable(contactState.contact, confirmationChannel))
  );
  const confirmationBlocked = preferenceUnavailable || explicitUnavailable;
  const primaryTheme = hasDogs ? (SIZE_THEME[entrySize(dogEntries[0])] || SIZE_FALLBACK) : SIZE_FALLBACK;
  // Availability preview only counts dogs whose size is actually known. A dog
  // awaiting a size choice is briefly absent from the preview rather than
  // counted as a guess — and the save is blocked until it has one, so the gap
  // closes as soon as staff answer.
  const selectedDogs = dogEntries
    .filter(e => entrySize(e))
    .map(e => ({ id: e.dog.id, size: entrySize(e), name: e.dog.name, service: e.service }));

  const finderDog = dogEntries.length === 1 ? selectedDogs[0] : null;
  const startFinder = () => {
    const { year, month, day } = londonNowParts();
    setFinderTime(new Date());
    setFinderCentre(toDateStr(new Date(year, month - 1, day + WINDOW_PAD_DAYS)));
  };
  const [finderTime, setFinderTime] = useState(() => new Date());
  useEffect(() => {
    if (!finderCentre) return;
    const timer = setInterval(() => setFinderTime(new Date()), 30_000);
    return () => clearInterval(timer);
  }, [finderCentre]);
  const suggestion = finderDog && diaryReady
    ? nextAppointment({
        dog: finderDog, bookingsByDate, dayOpenState, dailyDogCap, now: finderTime,
        daySettings: Object.fromEntries(Object.keys(searchDates).map(date => [date, daySettings[date]])),
      })
    : null;

  // Load the owner's trusted humans when the owner changes so the recipient
  // picker knows whether to appear — trusted contacts hydrate lazily, so the
  // humans map often doesn't carry them yet. Also clears any prior choice.
  useEffect(() => {
    notifyHumanIdsRef.current = null;
    let cancelled = false;
    if (!selectedHumanId) {
      setOwnerTrusted([]);
      return;
    }
    const owner = Object.values(humans || {}).find((h) => h?.id === selectedHumanId);
    if (owner?.trustedContacts?.length) {
      setOwnerTrusted(owner.trustedContacts);
      return;
    }
    fetchTrustedContactsForHuman(selectedHumanId)
      .then((res) => {
        if (!cancelled) setOwnerTrusted(res.trustedContacts || []);
      })
      .catch(() => {
        if (!cancelled) setOwnerTrusted([]);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedHumanId, humans]);

  // ─── handlers ───────────────────────────────────────────────────────────

  const handleSelectEntry = (entry) => {
    setConfirmationChannel("auto");
    setDogEntries([{ dog: entry.dog, humanKey: entry.humanKey, service: "full-groom", addons: [] }]);
    setSelectedHumanKey(entry.humanKey);
    setDogQuery(entry.dog.name);
    setError("");
  };

  // Snapshot the in-progress booking so App can park it while staff step out to
  // create a new dog/human, then re-open the wizard with their work restored
  // (see App's parkBooking/resumeParkedBooking). Pure UI state — nothing here
  // touches the write path or the capacity/booking gates.
  const captureDraft = () => {
    // Owner of the in-progress booking. Prefer the dogs already chosen
    // (selectedHumanId, derived from dogEntries[0]); fall back to the owner the
    // wizard was opened for (initialHumanId) when no dog is picked yet — e.g.
    // staff just created the customer and now want to add their first dog. This
    // is what lets AddDogModal open owner-locked instead of re-searching the
    // customer they made seconds ago.
    const ownerId = selectedHumanId || initialHumanId || null;
    const owner = ownerId
      ? Object.values(humans || {}).find((h) => h?.id === ownerId)
      : null;
    return {
      dateStr: selectedDateStr,
      slot: selectedSlot,
      entries: dogEntries.map((e) => ({
        dog: e.dog,
        humanKey: e.humanKey,
        service: e.service,
        addons: e.addons || [],
      })),
      owner: owner
        ? { id: owner.id, label: owner.fullName || selectedHumanKey, phone: owner.phone || "" }
        : null,
      confirmationChannel,
    };
  };
  const handleOpenAddDog = () => {
    if (savingRef.current) return;
    onOpenAddDog?.(captureDraft());
  };

  const handleAddAnotherDog = (dog) => {
    setDogEntries(prev => [...prev, { dog, humanKey: selectedHumanKey, service: "full-groom", addons: [] }]);
    setAddingAnotherDog(false);
    setSelectedSlot(""); // Reset slot — capacity may have changed
  };

  const handleRemoveDog = (dogId) => {
    if (savingRef.current) return;
    setDogEntries(prev => {
      const next = prev.filter(e => e.dog.id !== dogId);
      if (next.length === 0) {
        setSelectedHumanKey("");
        setDogQuery("");
        setSelectedDateStr("");
        setSelectedSlot("");
      }
      return next;
    });
    setSelectedSlot("");
  };

  const handleSizeChange = (dogId, newSize) => {
    setDogEntries(prev => prev.map(e =>
      e.dog.id === dogId ? { ...e, chosenSize: newSize } : e
    ));
  };

  const handleServiceChange = (dogId, newService) => {
    setDogEntries(prev => prev.map(e =>
      e.dog.id === dogId ? { ...e, service: newService } : e
    ));
  };

  const handleAddonsChange = (dogId, addon) => {
    setDogEntries(prev => prev.map(e => {
      if (e.dog.id !== dogId) return e;
      const current = e.addons || [];
      return {
        ...e,
        addons: current.includes(addon)
          ? current.filter(a => a !== addon)
          : [...current, addon],
      };
    }));
  };

  const handleClearAll = () => {
    if (savingRef.current) return;
    setConfirmationChannel("auto");
    setDogEntries([]);
    setSelectedHumanKey("");
    setDogQuery("");
    setSelectedDateStr("");
    setSelectedSlot("");
    setAddingAnotherDog(false);
  };

  const handleSelectDate = (date) => {
    const dateStr = toDateStr(date);
    setSelectedDateStr(dateStr);
    setSelectedSlot("");
  };

  const handleSelectSlot = (slot) => {
    setSelectedSlot(slot);
  };

  const requestClose = () => {
    if (savingRef.current) return;
    onClose();
  };

  const handleConfirm = () => {
    if (confirmationBlocked || receipt || savingRef.current) return;
    // Collect every missing field in one pass so staff don't have to re-submit
    // three times to find out what's still empty. Closed-day + duplicate-dog
    // checks remain separate because they only make sense once the basics
    // (dog + date + slot) are filled in.
    const missing = [];
    if (dogEntries.length === 0) missing.push("Pick a dog");
    // Never write a guessed size: capacity is computed from it (issue #683).
    for (const entry of dogEntries) {
      if (!entrySize(entry)) missing.push(`Set ${titleCase(entry.dog.name)}'s size`);
    }
    if (!selectedDateStr) missing.push("Pick a date");
    if (!selectedSlot) missing.push("Pick a time");
    if (missing.length > 0) {
      setError(
        missing.length === 1
          ? `${missing[0]} first`
          : `${missing.join(", ")} first`,
      );
      return;
    }

    // Closed-day guard. The TimeSlotPicker is hidden for closed days, but
    // staff can land here via an initialSlot prefill from a closed-day URL
    // or a stale state — fail loudly rather than silently writing a booking
    // the day view treats as cancelled.
    if (!isDateOpen(selectedDateStr, dayOpenState)) {
      setError("We're closed that day. Open it in day view or pick a different date.");
      return;
    }

    // Check for duplicate dogs on the same date/slot. Prefer the stable
    // _dogId — `dog_id` is the DB column name, but the booking objects in
    // bookingsByDate are camelCased and expose it as `_dogId`. Falling back
    // to dogName alone would over-block two different dogs that share a name
    // (e.g. two Alfies), so only treat name as a match when the ids agree
    // or the ids are missing entirely.
    const existingBookings = bookingsByDate?.[selectedDateStr] || [];
    for (const entry of dogEntries) {
      const duplicate = existingBookings.find((b) => {
        if (!isActiveBooking(b.status)) return false;
        if (b.slot !== selectedSlot) return false;
        if (b._dogId && entry.dog.id) return b._dogId === entry.dog.id;
        return b.dogName === entry.dog.name;
      });
      if (duplicate) {
        setError(`${entry.dog.name}'s already booked then`);
        return;
      }
    }

    // Recipient picker: when the owner has trusted humans and we haven't asked
    // yet, choose who gets notified before saving. Owner is the default; trusted
    // humans are opt-in. Skipped entirely when there are no trusted humans.
    if (ownerTrusted.length > 0 && notifyHumanIdsRef.current === null) {
      const owner = Object.values(humans || {}).find((h) => h?.id === selectedHumanId);
      setPendingNotifyPicker({
        owner: {
          id: selectedHumanId,
          fullName:
            owner?.fullName ||
            `${owner?.name || ""} ${owner?.surname || ""}`.trim() ||
            "Owner",
        },
        trusted: ownerTrusted
          .filter((c) => c.id)
          .map((c) => ({ id: c.id, fullName: c.fullName, relationship: c.relationship })),
      });
      return;
    }

    runSaveFlow();
  };

  // Recipient choice resumes here; historical and capacity decisions stay
  // explicit, while the message method is already visible in the drawer.
  const runSaveFlow = () => {
    const todayStr = toDateStr(new Date());
    if (selectedDateStr < todayStr) {
      setPendingPastConfirm(true);
      return;
    }
    saveBooking();
  };

  // Resolve the recipient picker: store the chosen ids (owner-only collapses to
  // the default — leave the ref empty so no redundant notify_human_ids is sent),
  // then resume the save flow.
  const confirmNotifyRecipients = (selectedIds) => {
    const ownerId = pendingNotifyPicker?.owner?.id;
    const ownerOnly =
      selectedIds.length === 0 ||
      (selectedIds.length === 1 && selectedIds[0] === ownerId);
    notifyHumanIdsRef.current = ownerOnly ? [] : selectedIds;
    setPendingNotifyPicker(null);
    runSaveFlow();
  };

  const buildBookingsForOverride = (capacity) => {
    const result = [];
    const occurrences = recurringWeeks > 0 ? Math.floor(52 / recurringWeeks) : 1;
    const baseDate = new Date(selectedDateStr + "T00:00:00");

    for (let i = 0; i < occurrences; i++) {
      const targetDate = new Date(baseDate);
      targetDate.setDate(baseDate.getDate() + (i * recurringWeeks * 7));
      const targetDateStr = toDateStr(targetDate);

      if (!isDateOpen(targetDateStr, dayOpenState)) {
        if (i === 0) {
          return {
            error: "We're closed that day. Open it in day view or pick a different date.",
            targetDateStr,
            bareError: true,
          };
        }
        continue;
      }

      const dayBookings = bookingsByDate?.[targetDateStr] || [];
      const settings = daySettings?.[targetDateStr];
      const activeSlots = buildSlotGrid(settings?.extraSlots || []);
      let simulated = [...dayBookings];

      let allFit = true;
      let failureReason = "";

      // Staff-blocked seats (day_settings.overrides) must gate the save the
      // same way they gate the picker — otherwise a slot shown as "over" would
      // save silently into a blocked seat without the override confirm dialog.
      const slotOverrides = settings?.overrides?.[selectedSlot] || {};
      for (const entry of dogEntries) {
        const size = entrySize(entry);
        const check = canBookSlot(simulated, selectedSlot, size, activeSlots, {
          overrides: slotOverrides,
          dogId: entry.dog.id,
          staffOverride: capacity
            ? { approval: true, capacity: true }
            : true,
        });
        if (!check.allowed) {
          allFit = false;
          failureReason = check.reason;
          break;
        }
        simulated = [
          ...simulated,
          { slot: selectedSlot, size, id: `check-${entry.dog.id}`, _dogId: entry.dog.id },
        ];
      }

      if (allFit) {
        // Only link the chat when every dog still belongs to the customer the
        // chat was opened for: staff can change the customer in the drawer.
        const linkConversation = Boolean(sourceConversationId && sourceHumanId)
          // Dogs carry the owner's id in _humanId (humanId is the display label).
          && dogEntries.every((entry) => (entry.dog._humanId || entry.dog.humanId) === sourceHumanId);
        dogEntries.forEach(entry => {
          result.push({
            id: crypto.randomUUID(),
            slot: selectedSlot,
            dogName: entry.dog.name,
            breed: entry.dog.breed,
            size: entrySize(entry),
            service: entry.service,
            addons: entry.addons || [],
            owner: entry.dog.humanId,
            _dogId: entry.dog.id,
            _bookingDate: targetDateStr,
            ...(capacity ? { staff_capacity_override: true } : {}),
            ...(notifyHumanIdsRef.current?.length
              ? { notify_human_ids: notifyHumanIdsRef.current }
              : {}),
            // "Preferred service" is saved as 'auto', not as the channel the
            // label shows: the server then resolves each recipient (owner and
            // any trusted contacts) with the same rule, so someone who isn't on
            // WhatsApp is still texted rather than skipped.
            confirmation_channel: confirmationChannel,
            ...(linkConversation ? { whatsapp_conversation_id: sourceConversationId } : {}),
          });
        });
      } else if (i === 0) {
        return { error: failureReason, targetDateStr };
      }
      // i > 0: silently skip (today's behaviour)
    }

    return { bookings: result };
  };

  // Persist the built bookings, then report honestly. onAdd now awaits the real
  // DB insert and resolves { ok, error, bookings }: show a receipt only once
  // the database has accepted it. A late rejection — e.g. a
  // capacity/duplicate race after the client preflight — surfaces in-modal so
  // staff can pick another slot, instead of a green toast that lied while the
  // optimistic row was quietly rolled back off the calendar.
  const commitBookings = async (bookings) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setIsSaving(true);
    // Snapshot the submitted draft before the await. Start over and dog
    // removal clear the live ref while the insert is still running; the
    // receipt must describe the recipients and booking that were saved.
    const owner = selectedHumanId
      ? Object.values(humans || {}).find((h) => h?.id === selectedHumanId)
      : null;
    const recipients = notifyHumanIdsRef.current?.length
      ? [...notifyHumanIdsRef.current]
      : selectedHumanId ? [selectedHumanId] : [];
    // With "Preferred service", the server skips an owner nobody can reach
    // (same rule as the label) and writes no log for them. Leave them off the
    // receipt so it reconciles the recipients who were actually messaged,
    // instead of waiting forever on a log that will never exist.
    const ownerSkipped = confirmationChannel === "auto" && Boolean(contactState.contact)
      && preferredConfirmationService(contactState.contact) === null;
    const humanIds = ownerSkipped ? recipients.filter((id) => id !== selectedHumanId) : recipients;
    const submitted = {
      humanIds,
      repeatDraft: dogEntries.length === 1 && bookings[0]?._dogId
        ? rebookDraft(bookings[0], selectedHumanId)
        : null,
      // Only the unreachable owner was selected: nothing will be sent.
      noRecipient: ownerSkipped && humanIds.length === 0,
      suppressed: confirmationChannel === "none",
      summary: `${dogEntries.map((entry) => titleCase(entry.dog.name)).join(", ")} · ${selectedDateDisplay} · ${selectedSlotLabel}`,
      ownerId: selectedHumanId,
      ownerName: owner?.name || owner?.fullName?.split(" ")[0] || "this customer",
    };
    let res;
    try {
      res = await onAdd(bookings, selectedDateStr);
    } catch {
      // An unknown save outcome must not be represented as success.
      res = { ok: false };
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
    if (res?.ok) {
      const saved = res.bookings || [];
      setReceipt({
        bookingIds: saved.map((booking) => booking.id).filter(Boolean),
        humanIds: submitted.humanIds,
        repeatDraft: submitted.repeatDraft,
        noRecipient: submitted.noRecipient,
        suppressed: submitted.suppressed,
        awaitingDeposit: saved.length > 0 && saved.every((booking) => booking.depositRequired && !booking.depositReceivedAt && !["Deposit Paid", "Paid in Full"].includes(booking.payment)),
        summary: submitted.summary,
        count: saved.length || bookings.length,
        ownerId: submitted.ownerId, ownerName: submitted.ownerName,
      });
    } else {
      setError(res?.error || "Couldn't confirm the booking. Your choices are still here. Check the calendar before trying again, in case it went through.");
    }
  };

  const saveBooking = async () => {
    // initialStaffCapacityOverride short-circuits the in-modal popup: the
    // day-view already asked "this slot is full, override and book?" and
    // the user confirmed. Going straight to capacity-override mode avoids
    // a second confirm.
    const confirmedOverride = initialStaffCapacityOverride && selectedDateStr === initialDateStr && selectedSlot === initialSlot;
    const outcome = buildBookingsForOverride(confirmedOverride);
    if (outcome.error) {
      if (!confirmedOverride && isCapacityRejection(outcome.error)) {
        setPendingCapacityOverride({ reason: outcome.error, targetDateStr: outcome.targetDateStr });
        return;
      }
      setError(
        outcome.bareError
          ? outcome.error
          : `Booking on ${outcome.targetDateStr} failed: ${outcome.error} (Choose a different starting date)`
      );
      return;
    }

    await commitBookings(outcome.bookings);
  };

  const confirmCapacityOverride = async () => {
    const outcome = buildBookingsForOverride(true);
    setPendingCapacityOverride(null);

    if (outcome.error) {
      // Override didn't help (e.g. a data-integrity reason or the recurring
      // week-1 still fails for some other reason). Fall back to hard error.
      setError(
        outcome.bareError
          ? outcome.error
          : `Booking on ${outcome.targetDateStr} failed: ${outcome.error} (Choose a different starting date)`
      );
      return;
    }

    await commitBookings(outcome.bookings);
  };

  // Format the selected date nicely (long form for the form label).
  const selectedDateDisplay = selectedDateStr
    ? (() => {
        const [y, m, d] = selectedDateStr.split("-").map(Number);
        const date = new Date(y, m - 1, d);
        return date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
      })()
    : "";

  // Short form for the header subtitle ("Mon 11 May") so the user can
  // always see which slot they're booking into without scrolling.
  const selectedDateShort = selectedDateStr
    ? (() => {
        const [y, m, d] = selectedDateStr.split("-").map(Number);
        const date = new Date(y, m - 1, d);
        return date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
      })()
    : "";

  // Slot label without the leading zero — "10:30am" reads better than "10:30".
  const selectedSlotLabel = selectedSlot
    ? (() => {
        const [h, mn] = selectedSlot.split(":").map(Number);
        const suffix = h >= 12 ? "pm" : "am";
        const hour = h > 12 ? h - 12 : (h === 0 ? 12 : h);
        return `${hour}:${String(mn).padStart(2, "0")}${suffix}`;
      })()
    : "";

  const subtitleParts = [];
  if (hasDogs) subtitleParts.push(dogEntries.map(e => titleCase(e.dog.name)).join(", "));
  if (selectedSlotLabel) subtitleParts.push(selectedSlotLabel);
  if (selectedDateShort) subtitleParts.push(selectedDateShort);
  const headerSubtitle = subtitleParts.length > 0
    ? subtitleParts.join(" · ")
    : "Search for a dog to get started";

  // ─── render ─────────────────────────────────────────────────────────────

  return (
    <DrawerShell
      onClose={requestClose}
      titleId="new-booking-title"
      modal={false}
      zIndex={900}
      widthClass="sm:max-w-[500px]"
      dismissOnEscape={!isSaving}
    >
        {/* Header \u2014 paper, matching /today. The size cue now lives on each
            selected dog's row (Task 6), not the shell. */}
        <div className="px-6 py-[18px] border-b border-brand-paper-line bg-white flex justify-between items-center shrink-0">
          <div>
            <div id="new-booking-title" className="font-display text-lg font-extrabold text-brand-ink">New booking</div>
            <div
              className="text-xs mt-0.5 text-slate-600"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              {headerSubtitle}
            </div>
          </div>
          <button
            type="button"
            onClick={requestClose}
            disabled={isSaving}
            aria-label="Close new booking"
            className="tap-target bg-transparent hover:bg-slate-100 transition-colors border-none rounded-lg w-8 h-8 flex items-center justify-center cursor-pointer text-base font-bold text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink/40"
          ><span aria-hidden="true">{"\u00D7"}</span></button>
        </div>

        {receipt ? <BookingReceipt receipt={receipt} onClose={onClose} onBookAnother={onBookAnother} onRebook={onRebook} /> : <>
        <div className="overflow-y-auto flex-1 min-h-0 overscroll-contain">
        {/* ─── WhatsApp context banner ─── */}
        {sourceMessageText && (
          <div className="mx-6 mt-4 rounded-tile border border-l-4 border-brand-paper-line border-l-brand-teal bg-white px-3.5 py-2.5 text-body text-slate-700">
            <span className="font-bold">From WhatsApp:</span> "{sourceMessageText.slice(0, 140)}"
          </div>
        )}

        {/* ─── Dog search / selection ─── */}
        <DogSearchSection
          dogs={dogs}
          humans={humans}
          dogsByHumanId={dogsByHumanId}
          ensureDogsForHumans={ensureDogsForHumans}
          dogEntries={dogEntries}
          selectedDateStr={selectedDateStr}
          dogQuery={dogQuery}
          setDogQuery={setDogQuery}
          selectedHumanKey={selectedHumanKey}
          selectedHumanId={selectedHumanId}
          addingAnotherDog={addingAnotherDog}
          setAddingAnotherDog={setAddingAnotherDog}
          primaryTheme={primaryTheme}
          onSelectEntry={handleSelectEntry}
          onAddAnotherDog={handleAddAnotherDog}
          onRemoveDog={handleRemoveDog}
          onSizeChange={handleSizeChange}
          onServiceChange={handleServiceChange}
          onAddonsChange={handleAddonsChange}
          onClearAll={handleClearAll}
          onOpenAddDog={handleOpenAddDog}
          draftLocked={isSaving}
          onOpenNewClient={onOpenNewClient}
          onSearchDogs={onSearchDogs}
          isSearchingDogs={isSearchingDogs}
          setError={setError}
        />

        {/* ─── Date, time, recurring (scrolling body) ─── */}
        <BookingFormFields
          finderDog={finderDog}
          onFind={diary.failed ? diary.retry : startFinder}
          searching={finderCentre && (diary.loading || !Object.keys(searchDates).length)}
          searchFailed={diary.failed}
          searched={!!finderCentre}
          suggestion={suggestion}
          hasDogs={hasDogs}
          bookingsByDate={bookingsByDate}
          dayOpenState={dayOpenState}
          daySettings={daySettings}
          selectedDateStr={selectedDateStr}
          selectedDateDisplay={selectedDateDisplay}
          selectedSlot={selectedSlot}
          selectedSlotLabel={selectedSlotLabel}
          selectedDogs={selectedDogs}
          recurringWeeks={recurringWeeks}
          setRecurringWeeks={setRecurringWeeks}
          primaryTheme={primaryTheme}
          onSelectDate={handleSelectDate}
          onSelectSlot={handleSelectSlot}
        >
          {hasDogs && selectedDateStr && selectedSlot && (
            <BookingConfirmationSection
              dogEntries={dogEntries}
              selectedDateStr={selectedDateStr}
              selectedDateDisplay={selectedDateDisplay}
              selectedSlotLabel={selectedSlotLabel}
              recurringWeeks={recurringWeeks}
              confirmationChannel={confirmationChannel}
              isSaving={isSaving}
              onChannelChange={setConfirmationChannel}
              contactState={contactState}
              configPricing={configPricing}
            />
          )}
        </BookingFormFields>
        </div>

        {/* ─── Pinned footer: error + booking action / Cancel ─── */}
        <BookingActions
          hasDogs={hasDogs}
          dogEntries={dogEntries}
          selectedDateStr={selectedDateStr}
          selectedSlot={selectedSlot}
          confirmationChannel={confirmationChannel}
          isSaving={isSaving}
          preferenceUnavailable={confirmationBlocked}
          error={error}
          onConfirm={handleConfirm}
          onClose={requestClose}
        />

        {pendingPastConfirm && (
          <ConfirmDialog
            title="Log a historical booking?"
            message={`${selectedDateDisplay || "This date"}${selectedSlotLabel ? ` at ${selectedSlotLabel}` : ""} is in the past — save anyway to keep the record?`}
            confirmLabel="Log as historical"
            cancelLabel="Cancel"
            variant="primary"
            onConfirm={() => { setPendingPastConfirm(false); saveBooking(); }}
            onCancel={() => setPendingPastConfirm(false)}
          />
        )}

        {pendingCapacityOverride && (
          <CapacityOverrideDialog
            reason={pendingCapacityOverride.reason}
            onConfirm={confirmCapacityOverride}
            onCancel={() => setPendingCapacityOverride(null)}
          />
        )}

        {pendingNotifyPicker && (
          <NotifyRecipientsDialog
            owner={pendingNotifyPicker.owner}
            trusted={pendingNotifyPicker.trusted}
            onConfirm={confirmNotifyRecipients}
            onCancel={() => setPendingNotifyPicker(null)}
          />
        )}
        </>}
    </DrawerShell>
  );
}

