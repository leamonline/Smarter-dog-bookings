// ============================================================
// src/components/dashboard/RightWorkflowSidebar.jsx
//
// Right-rail container. Owns the four data hooks once (so the cards
// don't double-subscribe), resolves a tone record per card, sorts
// the cards by tone (attention > active > calm) with within-tone
// urgency as the tiebreak, and collapses to a single one-line summary
// when every card is calm. Activity feed stays below the rail.
// ============================================================

import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { WhatsAppInboxCard } from "./WhatsAppInboxCard.jsx";
import { TomorrowRemindersCard } from "./TomorrowRemindersCard.jsx";
import { WaitlistCard } from "./WaitlistCard.jsx";
import { TodoListCard } from "./TodoListCard.jsx";
import { BookingHistoryCard } from "./BookingHistoryCard.jsx";
import { DeliveryFailuresCard } from "./DeliveryFailuresCard.jsx";
import { AgentFailuresCard } from "./AgentFailuresCard.jsx";
import { RightRailCalmRow } from "./RightRailCalmRow.jsx";
import { useWhatsAppSummary } from "../../supabase/hooks/useWhatsAppSummary";
import { useTomorrowReminders } from "../../supabase/hooks/useTomorrowReminders";
import { useDeliveryFailures } from "../../supabase/hooks/useDeliveryFailures";
import { useAgentFailures } from "../../supabase/hooks/useAgentFailures";
import { useWaitlistUpcoming } from "../../supabase/hooks/useWaitlistUpcoming";
import { useTodos } from "../../supabase/hooks/useTodos";
import { resolveInboxTone } from "./tone/inbox";
import { resolveRemindersTone } from "./tone/reminders";
import { resolveWaitlistTone } from "./tone/waitlist";
import { resolveTodosTone } from "./tone/todos";

const TONE_RANK = { attention: 0, active: 1, calm: 2 };

export function RightWorkflowSidebar({ onOpenWaitlist, onOpenTodos, onOpenReminders, onSelectFailure }) {
  const navigate = useNavigate();
  const inboxData = useWhatsAppSummary();
  const remindersData = useTomorrowReminders();
  const failuresData = useDeliveryFailures();
  const agentFailuresData = useAgentFailures();
  const { entries: waitlistEntries, loading: waitlistLoading, error: waitlistError } =
    useWaitlistUpcoming();
  const { todos, loading: todosLoading, error: todosError } = useTodos();

  const tones = useMemo(() => {
    return {
      inbox: resolveInboxTone({
        awaitingReply: inboxData.awaitingReply,
        oldestUnansweredAt: inboxData.oldestUnansweredAt,
      }),
      reminders: resolveRemindersTone({
        targetDate: remindersData.targetDate,
        sentCount: remindersData.sentCount,
        totalCount: remindersData.totalCount,
      }),
      waitlist: resolveWaitlistTone({ entries: waitlistEntries }),
      todos: resolveTodosTone({ todos }),
    };
  }, [
    inboxData.awaitingReply,
    inboxData.oldestUnansweredAt,
    remindersData.targetDate,
    remindersData.sentCount,
    remindersData.totalCount,
    waitlistEntries,
    todos,
  ]);

  const anyLoading =
    inboxData.loading ||
    remindersData.loading ||
    waitlistLoading ||
    todosLoading ||
    failuresData.loading ||
    agentFailuresData.loading;

  const hasError = inboxData.error || remindersData.error || waitlistError ||
    todosError || failuresData.error || agentFailuresData.error;

  // Render each card with stable identity so the DOM reorder doesn't
  // remount them (the inbox AI summary panel would otherwise flicker).
  const cards = useMemo(
    () =>
      [
        // Delivery failures only appear when there are any — always at the top
        // (attention + highest urgency) so a broken number can't be missed.
        ...(failuresData.count > 0
          ? [
              {
                key: "delivery-failures",
                tone: { tone: "attention", urgency: 100 },
                canonicalIndex: -1,
                node: (
                  <DeliveryFailuresCard
                    data={failuresData}
                    onSelectFailure={onSelectFailure}
                  />
                ),
              },
            ]
          : []),
        // Agent failures: surfaces swallowed WhatsApp-agent errors. Hidden when
        // count === 0 (the card returns null). Sits at attention + urgency 90,
        // just below delivery failures, so it can't be missed either.
        ...(agentFailuresData.count > 0
          ? [
              {
                key: "agent-failures",
                tone: { tone: "attention", urgency: 90 },
                canonicalIndex: -1,
                node: <AgentFailuresCard data={agentFailuresData} />,
              },
            ]
          : []),
        {
          key: "inbox",
          tone: tones.inbox,
          canonicalIndex: 0,
          node: (
            <WhatsAppInboxCard data={inboxData} onOpen={() => navigate("/whatsapp")} />
          ),
        },
        {
          key: "reminders",
          tone: tones.reminders,
          canonicalIndex: 1,
          node: <TomorrowRemindersCard data={remindersData} onOpen={onOpenReminders} />,
        },
        {
          key: "waitlist",
          tone: tones.waitlist,
          canonicalIndex: 2,
          node: (
            <WaitlistCard
              entries={waitlistEntries}
              loading={waitlistLoading}
              onOpen={onOpenWaitlist}
            />
          ),
        },
        {
          key: "todos",
          tone: tones.todos,
          canonicalIndex: 3,
          node: (
            <TodoListCard
              todos={todos}
              loading={todosLoading}
              onOpen={onOpenTodos}
            />
          ),
        },
      ].sort((a, b) => {
        const dt = TONE_RANK[a.tone.tone] - TONE_RANK[b.tone.tone];
        if (dt !== 0) return dt;
        const du = (b.tone.urgency ?? 0) - (a.tone.urgency ?? 0);
        if (du !== 0) return du;
        return a.canonicalIndex - b.canonicalIndex;
      }),
    [
      tones,
      inboxData,
      remindersData,
      failuresData,
      agentFailuresData,
      waitlistEntries,
      waitlistLoading,
      todos,
      todosLoading,
      navigate,
      onOpenWaitlist,
      onOpenTodos,
      onOpenReminders,
      onSelectFailure,
    ],
  );

  // While anything is still loading we don't yet know each card's true tone,
  // so keep them all as full cards rather than collapsing prematurely.
  const loud = anyLoading ? cards : cards.filter((c) => c.tone.tone !== "calm");
  const calm = anyLoading ? [] : cards.filter((c) => c.tone.tone === "calm");

  // Each calm card folds into a single tertiary-link chip in the summary row.
  const calmChipFor = (key) => {
    switch (key) {
      case "inbox":
        return { key, label: inboxData.error ? "Inbox" : "Inbox clear", onClick: () => navigate("/whatsapp") };
      case "reminders":
        return {
          key,
          label: remindersData.error ? "Reminders" : remindersData.totalCount > 0 ? "All reminders sent" : "No bookings tomorrow",
          onClick: onOpenReminders,
        };
      case "waitlist":
        return { key, label: waitlistError ? "Waitlist" : "Waitlist empty", onClick: onOpenWaitlist };
      case "todos":
        return { key, label: todosError ? "Tasks" : "All sorted", onClick: onOpenTodos };
      default:
        return null;
    }
  };
  const calmChips = calm.map((c) => calmChipFor(c.key)).filter(Boolean);

  return (
    <aside
      className="flex flex-col gap-4"
      aria-label="Workflow inbox and quick actions"
    >
      {/* Loud cards (attention / active) stay full and sit on top; the calm
          remainder collapses into one compact summary row beneath them so it
          supports the schedule rather than competing with it. */}
      {loud.map((c) => (
        <div key={c.key}>{c.node}</div>
      ))}
      {hasError && <p role="alert">Some workflow updates couldn’t be loaded.</p>}
      {calmChips.length > 0 && (
        <RightRailCalmRow chips={calmChips} allClear={!hasError && loud.length === 0} />
      )}
      <BookingHistoryCard />
    </aside>
  );
}
