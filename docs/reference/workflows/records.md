# Staff access, profiles and record maintenance

Use the correct owner record before adding a dog or changing pickup rights. Archiving hides an inactive record. Merging moves linked history, and deleting can remove dependent rows or be refused. A request for account deletion still needs staff action.

## Staff invitation and access · Reachable for an owner

1. `src/App.jsx` uses `src/supabase/hooks/useAuth.ts` and `getStaffAuthRouteState` to require an email and password session plus a staff profile. An authenticated account without that profile sees access denied. Sample access is a separate path. OAuth client sessions cannot acquire staff privileges through [`is_staff`](../functions/database-3.md#rpc0142), `is_owner` or [`get_my_role`](../functions/database-3.md#rpc0110).
2. An owner opens Team. `src/supabase/hooks/useStaffTeam.ts` invokes [`staff-invite`](../functions/edge.md#edge0028). `authoriseOwner` in `supabase/functions/staff-invite/handler.ts` checks origin, session, staff identity and owner role. Display name is 1–60 characters and email at most 254. Role defaults to staff and owner is an explicit choice.
3. The service creates an unconfirmed Auth user and profile and requests an email invite to `/reset-password`. Duplicate conflict does not replace an account. A later failure attempts to remove the newly created user. Verify the outcome before repeating if cleanup failed.
4. `src/components/auth/ResetPasswordPage.jsx` accepts a recovery or existing session, checks for compromise and requires 12 characters. The customer first-password gate uses eight. Staff can read team profiles under the staff policy. Updating one’s own row must preserve the role unless owner-authorised.

## Directories, trusted contacts and photos

1. Staff search Dogs or Humans, open a profile and follow linked records. `src/hooks/useProfileRouting.ts` synchronises the URL and selected profile. Staff-linked pickup contacts in `human_trusted_contacts` use [`replace_trusted_contacts`](../functions/database-5.md#rpc0216). A customer’s `src/components/customer/TrustedHumansSection.jsx` uses `customer_trusted_contacts` without looking up another customer.
2. [`save_customer_trusted_contact`](../functions/database-5.md#rpc0233) and [`remove_customer_trusted_contact`](../functions/database-5.md#rpc0214) check the linked human. Up to six entries, names up to 80 characters and relationship up to 40. A contact saved here is distinct from a login or an automatic notification recipient.
3. `src/supabase/hooks/useCustomerDogPhoto.ts` uploads a fresh object then changes the dog’s pointer. A definitive refusal permits cleanup. An uncertain pointer result needs inspection. [`customer_owns_dog_photo_path`](../functions/database-2.md#rpc0066) scopes a customer to their active dog’s folder. `src/hooks/useGroomPhotos.ts` uploads staff groom history separately, compensates a failed row save and issues one-hour signed URLs. A missing display URL does not mean the upload failed.
4. Archiving stamps the record and directories can restore it. Access checks differ by path. Do not assume archive has revoked Auth access. `ios/SmarterDog/CustomerShell.swift` sends an account deletion request via Messages. This is **Partial** because staff processing, identity verification and deletion remain outside that button.

## Merge and deletion · Reachable for staff with database checks

1. `src/components/modals/human-card/MergeHumanDialog.jsx` selects the surviving human. [`merge_humans`](../functions/database-4.md#rpc0171) takes ordered NOWAIT and advisory locks. Conflicting changes require a refreshed review. Visit_v1 or blocking children found by [`merge_has_blocking_visit_children`](../functions/database-7.md#rpc0344) require manual resolution.
2. The transaction moves dogs, pickup references, legacy visit links, overrides, waitlist, conversations, unread counts, linked contacts and related history. It combines notes and deposit and opt-out indicators, preserves STOP, resolves applicable financial links and deletes the loser. Generic merge and pending signup linking have different login behaviour.
3. `src/supabase/hooks/humans/useHumanMutations.ts` and `src/supabase/hooks/dogs/useDogMutations.ts` issue staff deletes with optimistic rollback. Foreign keys can cascade human to dogs to bookings or block deletion. A 23503 error does not uniquely identify a pickup reference. PR #1628 is outside this revision.

**Evidence** · `supabase/functions/staff-invite/handler.test.ts`, `supabase/tests/264_customer_trusted_contacts.test.sql`, `src/supabase/hooks/useCustomerDogPhoto.component.test.jsx`, `supabase/tests/247_whatsapp_merge_stop_provenance.test.sql`, `supabase/tests/271_merge_humans_visits_and_app_conversations.test.sql`, `supabase/tests/281_merge_humans_financial_child_preflight.test.sql`, `supabase/tests/297_mcp_oauth_default_deny.test.sql`. See [ADR 014](../../architecture/decisions/014-customer-added-trusted-humans-live-on-save.md).
