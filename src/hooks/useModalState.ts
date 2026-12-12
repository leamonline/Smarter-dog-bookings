/**
 * useModalState — manages all modal open/close state for App.jsx.
 * Extracted from App.jsx to reduce its size and improve testability.
 */
import { useState } from "react";
import type { Booking } from "../types/index";

// A parked dog entry — a selected dog plus its booking choices — carried out of
// the wizard while staff create a new dog/human, then restored on resume.
export interface BookingEntryDraft {
  dog: Record<string, unknown>;
  humanKey: string;
  service: string;
  addons: string[];
}

export interface NewBookingData {
  dateStr: string;
  // Optional: callers such as the keyboard shortcut and "book again" open the
  // drawer without a slot; the wizard treats undefined and "" alike.
  slot?: string;
  initialHumanId?: string;
  // "Book again" prefill — seed the wizard with a specific dog + service.
  initialDogId?: string;
  initialService?: string;
  initialAddons?: string[];
  // "Book from Inbox" prefill — one or more of the owner's dogs, each with
  // the service staff chose in the inbox. Resolved from the dogs map.
  initialDogs?: { dogId: string; service?: string; addons?: string[] }[];
  // Resume prefill — dog entries (existing + any newly created) restored when
  // the wizard re-opens after staff stepped out to add a dog/human mid-booking.
  initialEntries?: BookingEntryDraft[];
  // Confirmation choice parked with the draft. Omitted on older parked drafts.
  initialConfirmationChannel?: string;
  // Staff-only capacity override requested by the caller (e.g. the inbox).
  capacityOverride?: boolean;
  // WhatsApp hand-off: the conversation + message the booking came from.
  sourceConversationId?: string;
  // The chat's customer: the only owner whose dogs may be linked to the chat.
  sourceHumanId?: string;
  sourceMessageText?: string;
  ownerName?: string;
  // Called once with the saved bookings when this drawer session books
  // successfully (the inbox uses it to refresh and to add its thread note).
  onBooked?: (bookings: unknown[]) => void;
  // Remount key so a fresh session re-runs the wizard's one-shot prefills
  // (assigned by useBookingSession, never by callers).
  sessionKey?: number;
}

// A booking-in-progress parked while staff create a new dog/human. Pure UI
// state used only to re-open the wizard with the staff member's work intact.
export interface PendingBooking {
  dateStr: string;
  slot: string;
  entries: BookingEntryDraft[];
  owner: { id: string; label: string; phone: string } | null;
  confirmationChannel?: string;
  // Carried from the session that was parked (e.g. Book from Inbox) so the
  // resumed booking still reports back when it saves.
  onBooked?: (bookings: unknown[]) => void;
  // The WhatsApp chat a Book from Inbox session came from, and its customer.
  sourceConversationId?: string;
  sourceHumanId?: string;
}

export interface CollectionNoticeRequest {
  booking: Booking;
}

interface UseModalStateReturn {
  // State
  selectedHumanId: string | null;
  setSelectedHumanId: (id: string | null) => void;
  selectedDogId: string | null;
  setSelectedDogId: (id: string | null) => void;
  showDatePicker: boolean;
  setShowDatePicker: (show: boolean) => void;
  showNewBooking: NewBookingData | null;
  setShowNewBooking: (data: NewBookingData | null) => void;
  showAddDogModal: boolean;
  setShowAddDogModal: (show: boolean) => void;
  showNewClient: boolean;
  setShowNewClient: (show: boolean) => void;
  pendingBooking: PendingBooking | null;
  setPendingBooking: (data: PendingBooking | null) => void;
  collectionNotice: CollectionNoticeRequest | null;
  setCollectionNotice: (request: CollectionNoticeRequest | null) => void;
  selectedBooking: Booking | null;
  setSelectedBooking: (booking: Booking | null) => void;
  openWithReschedule: boolean;
  setOpenWithReschedule: (open: boolean) => void;
}

export function useModalState(): UseModalStateReturn {
  const [selectedHumanId, setSelectedHumanId] = useState<string | null>(null);
  const [selectedDogId, setSelectedDogId] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [showNewBooking, setShowNewBooking] = useState<NewBookingData | null>(null);
  const [showAddDogModal, setShowAddDogModal] = useState<boolean>(false);
  const [showNewClient, setShowNewClient] = useState<boolean>(false);
  const [pendingBooking, setPendingBooking] = useState<PendingBooking | null>(null);
  const [collectionNotice, setCollectionNotice] = useState<CollectionNoticeRequest | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [openWithReschedule, setOpenWithReschedule] = useState(false);

  return {
    selectedHumanId,
    setSelectedHumanId,
    selectedDogId,
    setSelectedDogId,
    showDatePicker,
    setShowDatePicker,
    showNewBooking,
    setShowNewBooking,
    showAddDogModal,
    setShowAddDogModal,
    showNewClient,
    setShowNewClient,
    pendingBooking,
    setPendingBooking,
    collectionNotice,
    setCollectionNotice,
    selectedBooking,
    setSelectedBooking,
    openWithReschedule,
    setOpenWithReschedule,
  };
}
