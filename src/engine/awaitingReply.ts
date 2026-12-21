// Who is awaiting a reply. The rule lives in the Edge tree so the dashboard
// summary and the browser share one copy (like customerName.ts); screens
// import it from here so only the engine crosses into that tree.
export {
  AWAITING_REPLY_COLUMNS,
  AWAITING_REPLY_MAX_AGE_DAYS,
  awaitingReplyCutoff,
  customerWroteLast,
  isAwaitingReply,
  type AwaitingReplyInput,
} from "../../supabase/functions/_shared/awaitingReply";
