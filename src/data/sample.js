import { BOOKING_STATUS } from "../constants/salon";

// `fullName` matches the shape live customer records have (transforms.ts), so
// anything that names a customer by id — the booking modal's pick-up person,
// for one — shows the name rather than the raw id ("H1") in sample mode.
export const SAMPLE_HUMANS = {
  "Sarah Jones": { id: "h1", fullName: "Sarah Jones", name: "Sarah", surname: "Jones", phone: "07700 900111", sms: true, whatsapp: true, email: "sarah@example.com", fb: "", insta: "@sarahj", tiktok: "", address: "123 Main St", notes: "Prefers texts", trustedIds: ["Dave Smith"], historyFlag: "1 No-show (Oct 2023)" },
  "Dave Smith": { id: "h2", fullName: "Dave Smith", name: "Dave", surname: "Smith", phone: "07700 900112", sms: true, whatsapp: false, email: "dave@example.com", fb: "davesmith", insta: "", tiktok: "", address: "456 Side St", notes: "", trustedIds: ["Sarah Jones"], historyFlag: "" },
  "Emma Wilson": { id: "h3", fullName: "Emma Wilson", name: "Emma", surname: "Wilson", phone: "07700 900113", sms: false, whatsapp: true, email: "emma@example.com", fb: "", insta: "", tiktok: "", address: "789 Park Rd", notes: "", trustedIds: [] },
  "Tom Baker": { id: "h4", fullName: "Tom Baker", name: "Tom", surname: "Baker", phone: "07700 900114", sms: true, whatsapp: true, email: "tom@example.com", fb: "", insta: "", tiktok: "", address: "101 High St", notes: "", trustedIds: [] },
  "Lisa Brown": { id: "h5", fullName: "Lisa Brown", name: "Lisa", surname: "Brown", phone: "07700 900115", sms: true, whatsapp: false, email: "lisa@example.com", fb: "", insta: "", tiktok: "", address: "202 Elm St", notes: "", trustedIds: [] },
  // Said STOP on WhatsApp: shows the profile's "WhatsApp is off" notice and
  // header badge offline (the re-enable dialog itself needs the live database).
  "Jenny Taylor": { id: "h6", fullName: "Jenny Taylor", name: "Jenny", surname: "Taylor", phone: "07700 900116", sms: false, whatsapp: false, email: "jenny@example.com", fb: "", insta: "", tiktok: "", address: "303 Oak St", notes: "", trustedIds: [], whatsappOptedOut: true, whatsappOptedOutAt: "2026-10-03T13:05:00.000000+00:00", whatsappOptedOutReason: "asked_on_whatsapp" },
  // Pepper is a no-show in the sample week, so Mark is already on a deposit.
  // The sentence is the one the database writes; the sample week has no fixed date.
  "Mark Johnson": { id: "h7", fullName: "Mark Johnson", name: "Mark", surname: "Johnson", phone: "07700 900117", sms: true, whatsapp: true, email: "mark@example.com", fb: "", insta: "", tiktok: "", address: "404 Pine St", notes: "", trustedIds: [], depositRequired: true, depositRequiredReason: "Deposit required after a no-show: Pepper on 22 Nov 2026" },
  // The owners of the dogs on the demo day stack, so a lifted card shows what
  // a real one does: WhatsApp, Call and the owner's file (November 2026).
  "Priya Raman": { id: "h8", fullName: "Priya Raman", name: "Priya", surname: "Raman", phone: "07700 900118", sms: true, whatsapp: true, email: "priya@example.com", fb: "", insta: "", tiktok: "", address: "505 Birch Rd", notes: "", trustedIds: [] },
  "Amy Clarke": { id: "h9", fullName: "Amy Clarke", name: "Amy", surname: "Clarke", phone: "07700 900119", sms: true, whatsapp: true, email: "amy@example.com", fb: "", insta: "", tiktok: "", address: "606 Cedar Way", notes: "", trustedIds: [] },
  "Rik Patel": { id: "h10", fullName: "Rik Patel", name: "Rik", surname: "Patel", phone: "07700 900120", sms: true, whatsapp: true, email: "rik@example.com", fb: "", insta: "", tiktok: "", address: "707 Ash Lane", notes: "", trustedIds: [] },
  "Helen Wright": { id: "h11", fullName: "Helen Wright", name: "Helen", surname: "Wright", phone: "07700 900121", sms: true, whatsapp: true, email: "helen@example.com", fb: "", insta: "", tiktok: "", address: "808 Willow Close", notes: "", trustedIds: [] },
};

export const SAMPLE_DOGS = {
  "Bella": { id: "d1", name: "Bella", breed: "Cockapoo", age: "3 yrs", size: "medium", humanId: "Sarah Jones", alerts: ["Allergic to oatmeal shampoo"], groomNotes: "Teddy bear cut, short on ears." },
  "Max": { id: "d2", name: "Max", breed: "Shih Tzu", age: "5 yrs", size: "small", humanId: "Dave Smith", alerts: ["Bites / Nips"], groomNotes: "Leave tail long." },
  "Luna": { id: "d3", name: "Luna", breed: "Cavapoo", age: "2 yrs", size: "small", humanId: "Emma Wilson", alerts: [], groomNotes: "" },
  "Charlie": { id: "d4", name: "Charlie", breed: "Bichon Frise", age: "4 yrs", size: "small", humanId: "Tom Baker", alerts: [], groomNotes: "" },
  "Daisy": { id: "d5", name: "Daisy", breed: "Poodle", age: "1 yr", size: "medium", humanId: "Lisa Brown" },
  "Milo": { id: "d6", name: "Milo", breed: "Maltese", age: "6 yrs", size: "small", humanId: "Jenny Taylor" },
  "Rex": { id: "d7", name: "Rex", breed: "Labrador", age: "7 yrs", size: "large", humanId: "Mark Johnson" },
  "Nala": { id: "d8", name: "Nala", breed: "Whippet", age: "4 yrs", size: "medium", humanId: "Priya Raman" },
  "Coco": { id: "d9", name: "Coco", breed: "Pomeranian", age: "2 yrs", size: "small", humanId: "Amy Clarke" },
  "Teddy": { id: "d10", name: "Teddy", breed: "Goldendoodle", age: "3 yrs", size: "medium", humanId: "Rik Patel" },
  "Poppy": { id: "d11", name: "Poppy", breed: "Cocker Spaniel", age: "5 yrs", size: "medium", humanId: "Helen Wright" },
  "Pepper": { id: "d12", name: "Pepper", breed: "Dachshund", age: "6 yrs", size: "small", humanId: "Mark Johnson" },
};

export const SAMPLE_BOOKINGS_BY_DAY = {
  mon: [
    { id: 1, slot: "08:30", dogName: "Bella", breed: "Cockapoo", size: "small", service: "full-groom", owner: "Sarah Jones", status: BOOKING_STATUS.ARRIVED, addons: [], pickupBy: "Dave Smith", payment: "Deposit Paid", depositAmount: 10, depositMethod: "bank_transfer", _dogId: "d1", _ownerId: "h1" },
    { id: 2, slot: "08:30", dogName: "Max", breed: "Shih Tzu", size: "medium", service: "bath-and-brush", owner: "Dave Smith", status: BOOKING_STATUS.BOOKED, addons: [], pickupBy: "Dave Smith", payment: "Due at Pick-up", createdAt: "2026-07-10T15:42:00Z", createdByName: "Sam", createdByRole: "staff", _dogId: "d2", _ownerId: "h2" },
    // Reconfirmed: the customer has told us they are coming, but the dog is
    // still at home. A fixture for the state exists so it can actually be seen
    // in the demo and asserted in a browser.
    { id: 10, slot: "08:30", dogName: "Nala", breed: "Whippet", size: "medium", service: "full-groom", owner: "Priya Raman", status: BOOKING_STATUS.RECONFIRMED, addons: [], payment: "Due at Pick-up", reminderState: "confirmed", reminderConfirmedAt: "2026-07-12T18:30:00Z", reminderConfirmedBy: "customer", createdAt: "2026-06-29T19:05:00Z", createdByName: "Priya Raman", createdByRole: "customer", _dogId: "d8", _ownerId: "h8" },
    { id: 3, slot: "09:00", dogName: "Luna", breed: "Cavapoo", size: "small", service: "full-groom", owner: "Emma Wilson", status: BOOKING_STATUS.READY_FOR_COLLECTION, payment: "Paid in Full", paidAmount: 42, _dogId: "d3", _ownerId: "h3" },
    { id: 4, slot: "09:00", dogName: "Charlie", breed: "Bichon Frise", size: "medium", service: "bath-and-deshed", owner: "Tom Baker", status: BOOKING_STATUS.ARRIVED, payment: "Deposit Paid", depositAmount: 10, depositMethod: "bank_transfer", _dogId: "d4", _ownerId: "h4" },
    { id: 5, slot: "10:00", dogName: "Daisy", breed: "Poodle", size: "small", service: "full-groom", owner: "Lisa Brown", status: BOOKING_STATUS.COMPLETED, payment: "Paid in Full", paidAmount: 42, _dogId: "d5", _ownerId: "h5" },
    // Deliberately bare (no status/payment) — exercises the board's recoverable
    // unknown-status warning without making the whole demo day unusable.
    { id: 6, slot: "10:00", dogName: "Milo", breed: "Maltese", size: "small", service: "bath-and-brush", owner: "Jenny Taylor", _dogId: "d6", _ownerId: "h6" },
    { id: 7, slot: "12:00", dogName: "Rex", breed: "Labrador", size: "large", service: "bath-and-deshed", owner: "Mark Johnson", status: BOOKING_STATUS.BOOKED, _dogId: "d7", _ownerId: "h7" },
    // Went home without paying. The one state on this screen that actually
    // costs the salon money, and the one the day stack was silent about
    // until #878: it has left the stack, and it is not in the takings, so
    // deriving the collected list from the takings made it disappear. There
    // was no fixture for it anywhere, which is a large part of why nobody
    // noticed. The stack itself cannot create this state — the check-out
    // chain always settles — but the mini invoice, the booking detail modal
    // and the other till all can, so the screen has to show it.
    // Did not turn up. A first-class status now, not a Cancelled row carrying
    // a reason: it must leave the active stack without being mistaken for a
    // cancellation, and it must not consume a seat.
    { id: 11, slot: "12:30", dogName: "Pepper", breed: "Dachshund", size: "small", service: "bath-and-brush", owner: "Mark Johnson", status: BOOKING_STATUS.NO_SHOW, cancelReason: "No-show", addons: [], payment: "Due at Pick-up", _dogId: "d12", _ownerId: "h7" },
    { id: 9, slot: "11:00", dogName: "Ziggy", breed: "Border Terrier", size: "small", service: "bath-and-brush", owner: "Nina Patel", status: BOOKING_STATUS.COMPLETED, payment: "Due at Pick-up", completedAt: "2026-07-13T11:40:00Z" },
  ],
  tue: [
    { id: 101, slot: "08:30", dogName: "Coco", breed: "Pomeranian", size: "small", service: "full-groom", owner: "Amy Clarke", status: BOOKING_STATUS.BOOKED, _dogId: "d9", _ownerId: "h9" },
    // Customer answered their WhatsApp reminder — exercises the customer tick
    // and the rule that a customer confirmation is never removable by staff.
    { id: 102, slot: "09:00", dogName: "Teddy", breed: "Goldendoodle", size: "medium", service: "bath-and-brush", owner: "Rik Patel", status: BOOKING_STATUS.BOOKED, reminderState: "confirmed", reminderConfirmedAt: "2026-07-14T06:50:00Z", reminderConfirmedBy: "customer", _dogId: "d10", _ownerId: "h10" },
    // Reminder sent, no reply yet — exercises "Needs confirmation" and the
    // staff Confirm action on the Daily Brief.
    { id: 103, slot: "09:30", dogName: "Poppy", breed: "Cocker Spaniel", size: "medium", service: "full-groom", owner: "Helen Wright", status: BOOKING_STATUS.BOOKED, reminderState: "sent", confirmationChannel: "whatsapp", _dogId: "d11", _ownerId: "h11" },
  ],
  wed: [
    // A cancelled booking on an open day — exercises the rule that cancelled
    // rows free their seat and must not render in the staff slot grid.
    { id: 8, slot: "09:00", dogName: "Luna", breed: "Cavapoo", size: "small", service: "full-groom", owner: "Emma Wilson", status: BOOKING_STATUS.CANCELLED, addons: [], pickupBy: "Emma Wilson", payment: "Refunded", _dogId: "d3", _ownerId: "h3" },
  ],
  thu: [], fri: [], sat: [], sun: [],
};

// ── WhatsApp inbox ────────────────────────────────────────────
// Offline fixtures for the Inbox workspace. useWhatsAppInbox serves these
// whenever there is no Supabase client (VITE_FORCE_OFFLINE=1, or missing creds
// in dev), so /inbox renders populated at every
// breakpoint without touching a real customer conversation.
//
// Timestamps are relative so the thread always looks current. Between them the
// first three conversations cover each row status the list can show — pending
// draft, failed send and needs-review — plus a failed outbound bubble and a
// pending AI draft in the thread. The fourth is a number with no customer
// record that said STOP (twice), for the thread's "WhatsApp is off" banner.
// An open SMS thread with no inbound timestamp is older still, so the first
// thread stays the same. SMS has no 24-hour window, so its reply box stays
// free text.

const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60_000).toISOString();

function isoDaysAhead(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// The staff Inbox demo uses the standard Mon–Wed opening pattern with no exceptions.
export const SAMPLE_INBOX_OPENING_HOURS = { days: {}, holidays: [] };

export const SAMPLE_WHATSAPP_CONVERSATIONS = [
  {
    id: "sample-request-sarah",
    phone_e164: "+447700900123",
    channel: "whatsapp",
    human_id: "h1",
    humans: {
      name: "Sarah",
      surname: "Jones",
      dogs: [
        { id: "sample-luna", name: "Luna", breed: "Cockapoo", size: "small" },
        { id: "sample-biscuit", name: "Biscuit", breed: "Cocker Spaniel", size: "small" },
      ],
    },
    agent_state: {
      dogName: "Luna",
      dogSize: "small",
      breed: "Cockapoo",
      dogAge: "4",
      service: "full-groom",
      preferredDay: "weekday",
      preferredTime: "morning",
    },
    last_customer_text: "Would Wednesday morning work?",
    last_message_text: "Would Wednesday morning work?",
    last_message_direction: "inbound",
    last_inbound_at: minutesAgo(18),
    last_message_at: minutesAgo(18),
    last_outbound_at: minutesAgo(180),
    unread_count: 1,
    closed_at: null,
    has_pending_draft: true,
    whatsapp_drafts: [
      { id: "sample-draft-sarah", state: "pending", intent: "booking_query", created_at: minutesAgo(17) },
    ],
  },
  {
    id: "sample-request-david",
    phone_e164: "+447700900124",
    channel: "whatsapp",
    human_id: "h2",
    humans: {
      name: "David",
      surname: "Miller",
      dogs: [{ id: "sample-milo", name: "Milo", breed: "Maltese", size: "small" }],
    },
    agent_state: {
      dogName: "Milo",
      dogSize: "small",
      service: "bath-and-brush",
      preferredDay: "Monday or Tuesday",
    },
    last_customer_text: "Do you have any appointment times next week?",
    last_message_text: "I can check a couple of mornings for you.",
    last_message_direction: "outbound",
    last_inbound_at: minutesAgo(24 * 60 + 72),
    last_outbound_at: minutesAgo(64),
    last_message_at: minutesAgo(64),
    unread_count: 0,
    closed_at: null,
    has_failed_message: true,
    latest_failed_message: {
      id: "d3",
      sent_at: minutesAgo(40),
      error_message: JSON.stringify([{ code: 131047, title: "Re-engagement message" }]),
    },
    whatsapp_drafts: [],
  },
  {
    id: "sample-request-priya",
    phone_e164: "+447700900125",
    channel: "whatsapp",
    human_id: null,
    humans: null,
    lead_status: "collecting",
    lead_payload: {
      customerName: "Priya",
      customerSurname: "Taylor",
      dogName: "Teddy",
      service: "puppy-groom",
      preferredDay: "next week",
    },
    last_customer_text: "I'd like to book a puppy groom next week.",
    last_message_text: "I'd like to book a puppy groom next week.",
    last_message_direction: "inbound",
    last_inbound_at: minutesAgo(126),
    last_message_at: minutesAgo(126),
    last_outbound_at: null,
    unread_count: 1,
    closed_at: null,
    needs_human_review: true,
    whatsapp_drafts: [
      {
        id: "sample-draft-priya",
        state: "pending",
        intent: "booking_query",
        risk_level: "high",
        handoff_required: true,
        created_at: minutesAgo(125),
      },
    ],
  },
  {
    id: "sample-stopped-unknown",
    phone_e164: "+447700900199",
    channel: "whatsapp",
    human_id: null,
    humans: null,
    whatsapp_opted_out_at: "2026-10-03T13:05:00.000000+00:00",
    whatsapp_last_stop_at: "2026-10-10T08:12:00.000000+00:00",
    last_customer_text: "STOP",
    last_message_text: "STOP",
    last_message_direction: "inbound",
    last_inbound_at: minutesAgo(60 * 24 * 4),
    last_message_at: minutesAgo(60 * 24 * 4),
    last_outbound_at: null,
    unread_count: 0,
    closed_at: null,
    whatsapp_drafts: [],
    whatsapp_booking_actions: [],
  },
  {
    id: "sample-closed-long-name",
    phone_e164: "+447700900150",
    channel: "whatsapp",
    human_id: "h-long",
    humans: {
      name: "Alexandria",
      surname: "Worthington-Smith",
      dogs: [{ id: "sample-pepper", name: "Pepper", breed: "Dachshund", size: "small" }],
    },
    last_customer_text: "Thanks, see you next time",
    last_message_text: "Thanks, see you next time",
    last_message_direction: "inbound",
    last_inbound_at: minutesAgo(60 * 24 * 6),
    last_outbound_at: minutesAgo(60 * 24 * 5),
    last_message_at: minutesAgo(60 * 24 * 5),
    unread_count: 0,
    closed_at: minutesAgo(60 * 24 * 5),
    whatsapp_drafts: [],
  },
  {
    id: "sample-sms-sam",
    phone_e164: "+447700900130",
    channel: "sms",
    human_id: "h-sms",
    humans: {
      name: "Sam",
      surname: "Text",
      dogs: [],
    },
    last_customer_text: null,
    last_message_text: "Booked for Monday at 9, by text.",
    last_message_direction: "outbound",
    last_inbound_at: null,
    last_outbound_at: minutesAgo(60 * 24 * 8),
    last_message_at: minutesAgo(60 * 24 * 8),
    unread_count: 0,
    closed_at: null,
    whatsapp_drafts: [],
  },
];

const sampleMessage = (id, direction, content, minutes, overrides = {}) => ({
  id,
  direction,
  content,
  sent_at: minutesAgo(minutes),
  channel: "whatsapp",
  status: direction === "inbound" ? "received" : "delivered",
  ...overrides,
});

export const SAMPLE_WHATSAPP_MESSAGES = {
  "sample-request-sarah": [
    sampleMessage("s1", "outbound", "Hi Sarah, thanks for getting in touch!", 180),
    sampleMessage("s2", "inbound", "Any chance of a morning slot this week?", 120),
    sampleMessage("s3", "outbound", "Of course — let me have a look at the diary for you.", 100),
    // A customer-portal link is one unbroken ~90-character word. It used to
    // push the bubble off the right of a phone screen; viewport-continuity
    // e2e keeps it inside the thread.
    sampleMessage(
      "s3-link",
      "outbound",
      "If you ever need to check, change or add anything, you can manage it all through your account at https://smarterdog.vercel.app/customer/manage/3f9c2e7a-4b1d-4c8e-9a6f-0d2b7e5c1a3f/bookings — or just message us and we'll sort it.",
      60,
    ),
    sampleMessage("s3-care", "inbound", "Luna has developed an allergy to oatmeal shampoo.", 34),
    sampleMessage("s3-trim", "inbound", "Could you leave the hair on Luna’s ears a little longer this time?", 29),
    sampleMessage("s4", "inbound", "Would Wednesday morning work?", 18),
  ],
  "sample-request-david": [
    sampleMessage("d1", "inbound", "Do you have any appointment times next week?", 24 * 60 + 72),
    sampleMessage("d2", "outbound", "I can check a couple of mornings for you.", 64),
    // Exercises the WhatsApp re-engagement failure and template recovery.
    sampleMessage("d3", "outbound", "Would Monday at 9:00am suit?", 40, {
      status: "failed",
      error_message: JSON.stringify([{ code: 131047, title: "Re-engagement message" }]),
    }),
  ],
  "sample-request-priya": [
    sampleMessage("p1", "inbound", "I'd like to book a puppy groom next week.", 126),
  ],
  "sample-stopped-unknown": [
    sampleMessage("x1", "inbound", "STOP", 60 * 24 * 4),
  ],
  "sample-closed-long-name": [
    sampleMessage("long-1", "inbound", "Thanks, see you next time", 60 * 24 * 6),
  ],
  "sample-sms-sam": [
    sampleMessage("sms-1", "outbound", "Booked for Monday at 9, by text.", 60 * 24 * 8, {
      channel: "sms",
    }),
  ],
};

// One pending AI draft so the thread's DraftPanel renders offline. Keyed by
// conversation; the others have no draft awaiting approval.
export const SAMPLE_WHATSAPP_DRAFTS = {
  "sample-request-sarah": {
    id: "sample-draft-sarah",
    state: "pending",
    intent: "booking_query",
    proposed_text:
      "Hiya Sarah! Wednesday morning works nicely for Luna — I've got 9:30am or 11:00am free. Which would suit you best?",
    confidence: 0.86,
    risk_level: "low",
    handoff_required: false,
    auto_send_eligible: false,
    model: "claude-sonnet-4-5",
    created_at: minutesAgo(17),
  },
};

export const SAMPLE_WHATSAPP_DOG_NAMES = {
  "sample-request-sarah": [
    { id: "sample-luna", name: "Luna" },
    { id: "sample-biscuit", name: "Biscuit" },
  ],
  "sample-request-david": [{ id: "sample-milo", name: "Milo" }],
  "sample-request-priya": [],
  "sample-stopped-unknown": [],
};

// Customer context for the workspace's Customer section, keyed by human_id so
// useCustomerContext can serve it offline. Priya has no human record on
// purpose — it exercises the "no customer match yet" state.
export const SAMPLE_CUSTOMER_CONTEXT = {
  h1: {
    human: {
      id: "h1",
      name: "Sarah",
      surname: "Jones",
      fullName: "Sarah Jones",
      phone: "07700 900123",
      email: "sarah.jones@example.com",
      notes: "Prefers morning appointments.",
    },
    dogs: [
      {
        id: "sample-luna",
        name: "Luna",
        breed: "Cockapoo",
        age: "4",
        size: "small",
        alerts: [],
        groomNotes: "Not scared of the dryer. Prefers light scissoring on face.",
      },
      {
        id: "sample-biscuit",
        name: "Biscuit",
        breed: "Cocker Spaniel",
        age: "6",
        size: "small",
        alerts: [],
        groomNotes: "",
      },
    ],
    // Luna and Biscuit came in together; a later cancellation must not count
    // as a groom. Drives the groom list on the inbox Customer panel.
    pastBookings: [
      {
        id: "sample-cancelled-luna",
        date: isoDaysAhead(-5),
        slot: "09:00",
        service: "full-groom",
        status: "Cancelled",
        dogName: "Luna",
        dogId: "sample-luna",
      },
      {
        id: "sample-past-luna",
        date: isoDaysAhead(-24),
        slot: "09:30",
        service: "full-groom",
        status: "Completed",
        dogName: "Luna",
        dogId: "sample-luna",
      },
      {
        id: "sample-past-biscuit",
        date: isoDaysAhead(-24),
        slot: "09:30",
        service: "bath-and-brush",
        status: "Completed",
        dogName: "Biscuit",
        dogId: "sample-biscuit",
      },
      {
        id: "sample-older-luna",
        date: isoDaysAhead(-66),
        slot: "10:00",
        service: "full-groom",
        status: "Completed",
        dogName: "Luna",
        dogId: "sample-luna",
      },
    ],
    upcomingBookings: [
      {
        id: "sample-upcoming-luna",
        date: isoDaysAhead(3),
        slot: "09:30",
        service: "full-groom",
        status: "Booked",
        dogName: "Luna",
        dogId: "sample-luna",
      },
      {
        id: "sample-upcoming-biscuit",
        date: isoDaysAhead(10),
        slot: "11:00",
        service: "bath-and-brush",
        status: "Reconfirmed",
        dogName: "Biscuit",
        dogId: "sample-biscuit",
      },
    ],
    trustedContacts: [{ id: "h2", fullName: "David Miller", relationship: "Partner" }],
    summary: "Sarah Jones · Luna (Cockapoo, small) · prefers morning appointments.",
  },
  h2: {
    human: {
      id: "h2",
      name: "David",
      surname: "Miller",
      fullName: "David Miller",
      phone: "07700 900124",
      email: "david@example.com",
      notes: "",
    },
    dogs: [
      {
        id: "sample-milo",
        name: "Milo",
        breed: "Maltese",
        age: "6",
        size: "small",
        alerts: ["Nervous with clippers"],
        groomNotes: "Leave ears slightly longer.",
      },
      // Archived (passed away): no card, no groom row, never "nothing booked".
      {
        id: "sample-rolo",
        name: "Rolo",
        breed: "Border Terrier",
        age: "14",
        size: "small",
        alerts: [],
        groomNotes: "",
        archivedAt: "2026-08-14T10:00:00Z",
      },
    ],
    // A no-show since Milo's last groom, and nothing booked.
    pastBookings: [
      {
        id: "sample-noshow-milo",
        date: isoDaysAhead(-12),
        slot: "11:00",
        service: "bath-and-brush",
        status: "No-show",
        dogName: "Milo",
        dogId: "sample-milo",
      },
      {
        id: "sample-past-milo",
        date: isoDaysAhead(-45),
        slot: "08:30",
        service: "full-groom",
        status: "Completed",
        dogName: "Milo",
        dogId: "sample-milo",
      },
      {
        id: "sample-past-rolo",
        date: isoDaysAhead(-150),
        slot: "09:00",
        service: "bath-and-brush",
        status: "Completed",
        dogName: "Rolo",
        dogId: "sample-rolo",
      },
    ],
    upcomingBookings: [],
    trustedContacts: [],
    summary: "David Miller · Milo (Maltese, small).",
  },
};
