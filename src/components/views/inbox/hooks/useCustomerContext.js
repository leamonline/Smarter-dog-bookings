// ============================================================
// src/components/views/inbox/hooks/useCustomerContext.js
//
// Fetches the "tell me about this customer" data for the inbox
// context panel:
//   - the matched humans row (name, phone, email, address, notes)
//   - all their dogs (size, breed, age, alerts, groom notes, archived)
//   - their recent bookings up to today and their upcoming ones, which the
//     panel turns into the groom list (see ./groomTimeline)
//   - their trusted contacts (people allowed to pick up the dog): the
//     staff-linked customers and the people the customer added in the portal
//
// No realtime — refreshes whenever humanId changes. The data is
// low-churn within a single session, so the cheap "refetch on
// selection" model beats the cost of a third realtime channel.
//
// `humanId` may be null (the conversation isn't matched to a humans
// row yet); in that case the hook returns an empty shape with a
// short explanation the caller can surface verbatim.
// ============================================================

import { useCallback, useEffect, useState } from "react";
import { UPCOMING_FOR_OWNER_LIMIT, useStaffInboxReads } from "../../../../supabase/hooks/useStaffInboxReads";
import { saveInboxNotes } from "../../../../supabase/hooks/staffInboxNotes";
import { registerResume } from "../../../../supabase/refreshOnResume.js";
import { SAMPLE_CUSTOMER_CONTEXT } from "../../../../data/sample.js";
import { logger } from "../../../../lib/logger";
import { buildCustomerSummary } from "./customerContextSummary.js";
import { hasPastGroom } from "./groomTimeline";

const CUSTOMER_CONTEXT_TIMEOUT_MS = 10_000;

const EMPTY_RESULT = Object.freeze({
  human: null,
  dogs: [],
  pastBookings: [],
  lastServiceByDogId: {},
  trustedContacts: [],
  customerAddedContacts: [],
  upcomingBookings: [],
  upcomingComplete: true,
  summary: "",
});

function todayDateStr() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function useCustomerContext(humanId) {
  const inboxReads = useStaffInboxReads();
  const [data, setData] = useState(EMPTY_RESULT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => registerResume(() => setRefreshKey((key) => key + 1)), []);

  // Re-run the fetch on demand — used after the "Update notes" action
  // writes to humans.notes / dogs.groom_notes so the panel reflects it.
  const refetch = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    let cancelled = false;
    let timedOut = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, CUSTOMER_CONTEXT_TIMEOUT_MS);

    const stopLoading = () => {
      window.clearTimeout(timeoutId);
      if (!cancelled) setLoading(false);
    };

    if (!humanId) {
      window.clearTimeout(timeoutId);
      setData(EMPTY_RESULT);
      setLoading(false);
      setError(null);
      return undefined;
    }

    if (!inboxReads.connected) {
      // Offline / unconfigured client. Serve the shared fixture when there is
      // one so the Customer section renders populated for visual review;
      // otherwise fall back to the empty shape, which is what the panel's
      // "not connected" / no-match state expects.
      window.clearTimeout(timeoutId);
      setData(SAMPLE_CUSTOMER_CONTEXT[humanId] ?? EMPTY_RESULT);
      setLoading(false);
      setError(null);
      return undefined;
    }

    setLoading(true);
    setError(null);
    setData(EMPTY_RESULT);

    (async () => {
      try {
        const today = todayDateStr();
        // The reads run in parallel through the repository layer. Recent
        // bookings across all of this customer's dogs, up to and including
        // today, newest first and every status: the groom list picks the
        // ones that happened, and the same rows give each dog its most
        // recent service, which prefills the booking pane's service selectors.
        const [humanRes, dogsRes, pastRes, trustedRes, upcomingRes, customerAddedRes] =
          await inboxReads.loadCustomerContext(humanId, {
            today,
            signal: controller.signal,
          });

        if (cancelled) return;
        window.clearTimeout(timeoutId);

        // maybeSingle returns null data + null error when no row;
        // we only treat real errors as errors.
        if (humanRes.error) throw humanRes.error;
        if (dogsRes.error) throw dogsRes.error;
        if (pastRes.error && pastRes.error.code !== "PGRST116") {
          throw pastRes.error;
        }
        if (trustedRes.error) throw trustedRes.error;
        if (upcomingRes.error) throw upcomingRes.error;
        // Fail closed: a missing customer-added list must not read as "no
        // one else may collect", so it fails the panel like the others.
        if (customerAddedRes.error) throw customerAddedRes.error;

        const human = humanRes.data
          ? {
              id: humanRes.data.id,
              name: humanRes.data.name || "",
              surname: humanRes.data.surname || "",
              fullName: `${humanRes.data.name || ""} ${humanRes.data.surname || ""}`.trim(),
              phone: humanRes.data.phone || "",
              email: humanRes.data.email || "",
              address: humanRes.data.address || "",
              notes: humanRes.data.notes || "",
              updatedAt: humanRes.data.updated_at,
              sms: humanRes.data.sms === true,
              whatsapp: humanRes.data.whatsapp === true,
              historyFlag: humanRes.data.history_flag || "",
            }
          : null;

        const dogs = (dogsRes.data || []).map((d) => ({
          id: d.id,
          name: d.name || "",
          breed: d.breed || "",
          age: d.age || "",
          size: d.size || null,
          alerts: Array.isArray(d.alerts) ? d.alerts : [],
          groomNotes: d.groom_notes || "",
          updatedAt: d.updated_at,
          archivedAt: d.archived_at || null,
        }));

        const recentBookings = pastRes.data || [];
        const pastBookings = recentBookings.map((row) => ({
          id: row.id,
          date: row.booking_date,
          slot: row.slot,
          service: row.service,
          status: row.status,
          dogName: row.dogs?.name || "",
          dogId: row.dog_id,
        }));

        // Rows are newest-first, so the first service seen for a dog is its
        // most recent one. Prefills the booking pane's per-dog service.
        const lastServiceByDogId = {};
        for (const row of recentBookings) {
          if (row?.dog_id && row.service && !lastServiceByDogId[row.dog_id]) {
            lastServiceByDogId[row.dog_id] = row.service;
          }
        }

        const trustedContacts = (trustedRes.data || [])
          .map((row) => {
            const t = row.trusted;
            if (!t) return null;
            const fullName = `${t.name || ""} ${t.surname || ""}`.trim();
            if (!fullName) return null;
            return {
              id: row.trusted_id,
              fullName,
              relationship: row.relationship || "",
            };
          })
          .filter(Boolean);

        // Never customer records: shown, not clickable, marked as the
        // customer's own addition.
        const customerAddedContacts = (customerAddedRes.contacts || [])
          .map((c) => ({
            id: c.id,
            fullName: `${c.name || ""} ${c.surname || ""}`.trim(),
            relationship: c.relationship || "",
            addedByCustomer: true,
          }))
          .filter((c) => c.fullName);

        const upcomingBookings = (upcomingRes.data || []).map((row) => ({
          id: row.id,
          date: row.booking_date,
          slot: row.slot,
          service: row.service,
          status: row.status,
          dogName: row.dogs?.name || "",
          dogId: row.dog_id,
        }));

        // A full page may have left later bookings out.
        const upcomingComplete = (upcomingRes.data || []).length < UPCOMING_FOR_OWNER_LIMIT;

        const summary = buildCustomerSummary({
          human,
          dogs,
          hasPastGroom: hasPastGroom(pastBookings, today),
        });

        setData({ human, dogs, pastBookings, lastServiceByDogId, trustedContacts, customerAddedContacts, upcomingBookings, upcomingComplete, summary });
      } catch (err) {
        if (cancelled) return;
        logger.error("useCustomerContext:", err);
        setError(
          timedOut || controller.signal.aborted
            ? "Timed out loading customer details. Please retry."
            : err instanceof Error ? err.message : String(err),
        );
        setData(EMPTY_RESULT);
      } finally {
        stopLoading();
      }
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [humanId, refreshKey, inboxReads]);

  async function saveNotes(dogId, value) {
    const owner = data.human.id;
    const record = dogId === null ? data.human : data.dogs.find(dog => dog.id === dogId);
    const saved = inboxReads.connected
      ? await saveInboxNotes(owner, dogId, record.updatedAt, value)
      : { value, updatedAt: record.updatedAt };
    setData(current => {
      if (current.human?.id !== owner) return current;
      if (dogId === null) return { ...current, human: { ...current.human, notes: saved.value, updatedAt: saved.updatedAt } };
      return { ...current, dogs: current.dogs.map(dog =>
        dog.id === dogId ? { ...dog, groomNotes: saved.value, updatedAt: saved.updatedAt } : dog) };
    });
  }

  return { ...data, loading, error, refetch, saveNotes };
}
