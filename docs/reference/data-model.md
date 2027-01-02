# Records, relationships and access

The public TypeScript catalogue in `src/supabase/database.types.ts` supplies a cross-check for column and relationship names. Ordered migrations govern behaviour. Private objects are reconstructed from SQL. Explicit grants are listed in migration order and must be interpreted with schema privileges, role inheritance, RLS, definer context and the OAuth pre-request guard. No hosted grants are asserted.

## Lifecycle

| Record | Identity and transitions | Access and side effects |
|---|---|---|
| Human and dog | A linked login can own a human, a human owns dogs. Placeholder → submitted → approved, archived or linked. Staff-created clients can start approved. | Customer gates are distinct from write checks. Merges can transfer many children. Restrictive foreign keys can prevent deletion. |
| Trusted contact | A customer-owned contact differs from a link to another human. | Customer RPCs maintain separate contacts. Staff select and delete policies do not confer a customer login. |
| Visit and booking | A booking is a dog, date and slot. Visit and lineage identity coexist with legacy group identifiers. A group alone need not identify one appointment. | Do not infer membership from matching names or a shared owner. [ADR 005](../architecture/decisions/005-fail-closed-on-ambiguous-legacy-visit-grouping.md). |
| Day and holiday | Dated open state, overrides, closures, extras and immediate flags combine with a weekly default. | Operational closures can create staff tasks. Holiday visibility and diary reopening are separate. |
| Waitlist and emergency | A request can become a timed offer. A closure creates reserved dates, affected visits, recipient invitations and receipts. | Customer, staff, service and capability-token paths differ. Resolution and notification state are separate. |
| Payment | Due at Pick-up → Deposit Paid → Paid in Full, with direct full payment possible. Card deposits and Terminal attempts keep separate state. | Staff correction creates history. A stored status cannot establish actual settlement or refund. |
| Conversations | WhatsApp events feed messages, drafts, actions and sessions. App threads keep independent unread counters. | Staff and owner reads differ. Number-level STOP and delivery history outlive individual drafts. |
| Communication | Pending → provider accepted or failed. Dedicated intents also represent reserved, sending and unknown states. | Callback identity and evidence govern fallback. A delivered receipt says nothing about collection. |
| Policy | Legacy compatibility and visit_v1 coexist. Effective time controls activation. | Unused commands and audit ledgers do not imply policy activation. |

```mermaid
stateDiagram-v2
    [*] --> Booked
    Booked --> Reconfirmed
    Booked --> Arrived
    Reconfirmed --> Arrived
    Reconfirmed --> Booked: Date changes
    Arrived --> Ready
    Ready --> Completed
    Booked --> Cancelled
    Reconfirmed --> Cancelled
    Booked --> NoShow
    Reconfirmed --> NoShow
```

This is the ordinary path, not an exhaustive transition constraint. Ready means Ready for collection. NoShow means No-show. Staff corrections can regress lifecycle timestamps. Cancelled and No-show free capacity. See `src/constants/salon.ts`, [`set_booking_lifecycle_timestamps`](functions/database-5.md#rpc0243), [`reset_reminder_on_reschedule`](functions/database-5.md#rpc0225) and [`classify_same_day_customer_cancellation`](functions/database-7.md#rpc0317).

## Catalogue interpretation

- [Policy predicates](functions/policies.md), [trigger events](functions/triggers.md), [explicit indexes](functions/schema.md) and [migration register](functions/migrations.md) give the enforcement trail. Numeric provenance is the timestamp prefix of the migration filename.
- No application enum type was found by the ordered CREATE TYPE scan or the public generated enum map. Text checks and TypeScript unions still constrain values. Constraint evidence below includes inline definitions and named alterations. Dynamically removed checks, implied names and inherited defaults need catalogue comparison. Old column defaults in an inline fragment are not a reliable current default.
- Realtime entries record explicit publication additions. A browser subscription alone does not create publication membership. Bucket declarations are private. A Storage row and its object bytes are backed up separately.
- `src/supabase/repositories/staffDogCareRepo.ts` uses `readCare`, `insertCare` and `deleteCare` for staff welfare or grooming notes tied to a dog, optional booking and source message. Confirm a failed write before retrying. `supabase/tests/293_staff_dog_care.test.sql` covers the database boundary.

### TABLE0001

**`public.ai_whatsapp_settings`** · `supabase/migrations/20260727121000_ai_whatsapp_controls.sql`

RLS · enabled · 20260727121000. Policies · none indexed. Triggers · none indexed.

- Columns · `enabled`, `singleton`, `updated_at`, `updated_by`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public (20260727121000) → revoke all anon, authenticated (20260727121000).
- Example client references · `supabase/functions/whatsapp-send/handler.ts`. Test references · `src/security/aiWhatsappControls.test.ts`, `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`, `supabase/tests/132_ai_whatsapp_controls.test.sql`.
- Constraint evidence in migration order after named drops
- `singleton boolean primary key default … check (singleton)` · 20260727121000

### TABLE0002

**`public.app_booking_access`** · `supabase/migrations/20261214090000_customer_app_booking_switch.sql`

RLS · enabled · 20261214090000. Policies · none indexed. Triggers · none indexed.

- Columns · `mode`, `singleton`, `updated_at`, `updated_by`.
- Declared references · `auth.users`. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated (20261214090000).
- Example client references · not determined. Test references · `supabase/tests/285_customer_app_booking_switch.test.sql`.
- Constraint evidence in migration order after named drops
- `singleton boolean primary key default … check (singleton)` · 20261214090000
- `mode text not null default … check (mode in ('off', 'named', 'everyone'))` · 20261214090000
- `updated_by uuid references auth.users(id) on delete set null` · 20261214090000

### TABLE0003

**`public.app_booking_testers`** · `supabase/migrations/20261214090000_customer_app_booking_switch.sql`

RLS · enabled · 20261214090000. Policies · none indexed. Triggers · none indexed.

- Columns · `added_at`, `added_by`, `human_id`, `note`.
- Declared references · `auth.users`, `public.humans`. Generated relationships · `humans`.
- Explicit access changes · revoke all public, anon, authenticated (20261214090000).
- Example client references · not determined. Test references · `supabase/tests/285_customer_app_booking_switch.test.sql`.
- Constraint evidence in migration order after named drops
- `human_id uuid primary key references public.humans(id) on delete cascade` · 20261214090000
- `note text check (note is null or length(note) <= 200)` · 20261214090000
- `added_by uuid references auth.users(id) on delete set null` · 20261214090000

### TABLE0004

**`public.app_conversations`** · `supabase/migrations/20261122170000_app_messaging.sql`

RLS · enabled · 20261122170000. Policies · [POLICY0001](functions/policies.md#policy0001) [POLICY0002](functions/policies.md#policy0002). Triggers · [TRIGGER0001](functions/triggers.md#trigger0001) [TRIGGER0002](functions/triggers.md#trigger0002).

- Columns · `created_at`, `customer_unread_count`, `human_id`, `id`, `last_message_at`, `last_message_sender`, `last_message_text`, `staff_unread_count`, `updated_at`.
- Declared references · `public.humans`. Generated relationships · `humans`.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20261122170000) → grant select authenticated (20261122170000) → grant select, insert, update, delete service_role (20261122170000).
- Example client references · `ios/SmarterDog/MessengerClient.swift`, `src/supabase/hooks/useAppInboxOverlay.ts`. Test references · `supabase/tests/266_app_messaging.test.sql`, `supabase/tests/271_merge_humans_visits_and_app_conversations.test.sql`, `supabase/tests/293_staff_dog_care.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261122170000
- `human_id uuid not null unique references public.humans(id) on delete cascade` · 20261122170000
- `last_message_sender text check (last_message_sender is null or last_message_sender in ('customer', 'staff'))` · 20261122170000
- `staff_unread_count integer not null default … check (staff_unread_count >= 0)` · 20261122170000
- `customer_unread_count integer not null default … check (customer_unread_count >= 0)` · 20261122170000

### TABLE0005

**`public.app_messages`** · `supabase/migrations/20261122170000_app_messaging.sql`

RLS · enabled · 20261122170000. Policies · [POLICY0003](functions/policies.md#policy0003) [POLICY0004](functions/policies.md#policy0004). Triggers · [TRIGGER0003](functions/triggers.md#trigger0003).

- Columns · `body`, `conversation_id`, `created_at`, `customer_read_at`, `id`, `sender`, `staff_read_at`, `staff_user_id`.
- Declared references · `auth.users`, `public.app_conversations`. Generated relationships · `app_conversations`.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20261122170000) → grant select authenticated (20261122170000) → grant select, insert, update, delete service_role (20261122170000).
- Example client references · `ios/SmarterDog/MessengerClient.swift`, `src/supabase/hooks/useAppInboxOverlay.ts`. Test references · `src/security/iosApiContract.test.ts`, `supabase/tests/266_app_messaging.test.sql`, `supabase/tests/271_merge_humans_visits_and_app_conversations.test.sql`, `supabase/tests/293_staff_dog_care.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261122170000
- `conversation_id uuid not null references public.app_conversations(id) on delete cascade` · 20261122170000
- `sender text not null check (sender in ('customer', 'staff'))` · 20261122170000
- `staff_user_id uuid references auth.users(id) on delete set null` · 20261122170000
- `body text not null check (char_length(body) between 1 and 2000)` · 20261122170000
- `check (sender <> 'customer' or staff_user_id is null)` · 20261122170000

### TABLE0006

**`public.app_settings`** · `supabase/migrations/20260424003835_whatsapp_agent_config.sql`

RLS · enabled · 20260424003835. Policies · [POLICY0005](functions/policies.md#policy0005). Triggers · none indexed.

- Columns · `key`, `updated_at`, `value`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public (20260424003835) → revoke all anon (20260424003835) → revoke all authenticated (20260424003835) → grant all service_role (20260424003835).
- Example client references · not determined. Test references · no direct test reference located.
- Constraint evidence in migration order after named drops
- `key text primary key` · 20260424003835

### TABLE0007

**`public.booking_capacity_audit`** · `supabase/migrations/20260519000000_capacity_trigger_hardening.sql`

RLS · enabled · 20260519000000. Policies · [POLICY0006](functions/policies.md#policy0006) [POLICY0007](functions/policies.md#policy0007). Triggers · none indexed.

- Columns · `auth_uid`, `booking_date`, `booking_id`, `created_at`, `id`, `is_staff`, `op`, `session_replication_role`, `size`, `slot`, `staff_capacity_override`, `status`, `v_daily_cap`, `v_day_count`, `v_enforce`, `v_max_seats`, `v_override`, `v_seats_needed`, `v_seats_used_array`, `v_used`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all anon, authenticated (20260519000000).
- Example client references · not determined. Test references · `supabase/tests/115_customer_cancellation_concurrency.test.sql`, `supabase/tests/277_ios_confirm_reschedule_lock_order.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260519000000
- `op text not null check (op in ('insert','update'))` · 20260519000000

### TABLE0008

**`public.booking_change_destination_reservations`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · none indexed.

- Columns · `booking_date`, `consumed_at`, `created_at`, `destination_hash`, `human_id`, `id`, `proposal_revision`, `purpose`, `released_at`, `request_id`, `slot_assignments`, `source_visit_id`, `state`.
- Declared references · `public.booking_change_requests`, `public.humans`. Generated relationships · `booking_change_requests`, `humans`.
- Explicit access changes · revoke all public, anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `human_id uuid not null references public.humans(id)` · 20260726144002
- `proposal_revision integer not null check (proposal_revision > 0)` · 20260726144002
- `purpose text not null check (purpose in ( 'auto_confirm_review','new_booking_alternative','reschedule_counterproposal' ))` · 20260726144002
- `state text not null check (state in ('held','consumed','released'))` · 20260726144002
- `foreign key (request_id, human_id, source_visit_id) references public.booking_change_requests(id, human_id, source_visit_id)` · 20260726144002
- `check ((state = 'held') = (consumed_at is null and released_at is null))` · 20260726144002
- `check ((state = 'consumed') = (consumed_at is not null and released_at is null))` · 20260726144002
- `check ((state = 'released') = (released_at is not null and consumed_at is null))` · 20260726144002

### TABLE0009

**`public.booking_change_requests`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · [POLICY0008](functions/policies.md#policy0008). Triggers · [TRIGGER0004](functions/triggers.md#trigger0004) [TRIGGER0005](functions/triggers.md#trigger0005) [TRIGGER0006](functions/triggers.md#trigger0006).

- Columns · `channel`, `customer_message`, `decided_at`, `decided_by`, `decision_reason`, `human_id`, `id`, `kind`, `outcome_key`, `proposed_visit_id`, `provider_message_id`, `reason_code`, `received_at`, `requested_at`, `requested_booking_date`, `requested_destination_hash`, `requested_slot_assignments`, `review_id`, `revision`, `source_revision`, `source_visit_id`, `status`, `target_booking_id`.
- Declared references · `auth.users`, `public.booking_visits`, `public.bookings`, `public.humans`. Generated relationships · `booking_visit_bill_summary`, `booking_visits`, `bookings`, `humans`.
- Explicit access changes · revoke all public, anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyCustomerReviewMigration.test.ts`, `src/security/bookingPolicyLedgerMigration.test.ts`, `src/security/customerOverrideRescheduleMigration.test.ts`, `src/security/emergencyRebookingMigration.test.ts`, `supabase/tests/155_customer_visit_commands.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `source_visit_id uuid not null references public.booking_visits(id)` · 20260726144002
- `proposed_visit_id uuid references public.booking_visits(id)` · 20260726144002
- `human_id uuid not null references public.humans(id)` · 20260726144002
- `revision integer not null default … check (revision > 0)` · 20260726144002
- `kind text not null check (kind in ('cancel','reschedule','partial_change','staff_alternative'))` · 20260726144002
- `channel text not null check (channel in ('website','whatsapp','staff'))` · 20260726144002
- `reason_code text not null check (reason_code in ( 'on_time_customer_change','salon_change','accepted_late_customer_request', 'source_deadline_late','destination_last_minute_staff_review', 'auto_confirm_disabled_staff_review','staff_alternative','staff_partial_change' ))` · 20260726144002
- `status text not null check (status in ( 'pending_staff','waiting_customer','accepted','declined','withdrawn','closed' ))` · 20260726144002
- `decided_by uuid references auth.users(id)` · 20260726144002
- `outcome_key text unique` · 20260726144002
- `foreign key (source_visit_id, human_id) references public.booking_visits(id, human_id)` · 20260726144002
- `unique (id, human_id, source_visit_id)` · 20260726144002
- `check ( (kind in ('reschedule','staff_alternative') and requested_booking_date is not null and requested_slot_assignments is not null and requested_destination_hash is not null and source_revision is not null) or (kind not in ('reschedule','staff_alternative') and requested_booking_date is null and requested_slot_assignments is null and requested_destination_hash is null and source_revision is null and review_id is null) )` · 20260726144002
- `add column if not exists target_booking_id uuid references public.bookings(id)` · 20260728133020
- `add constraint booking_change_requests_reason_code_check check (reason_code in ( 'on_time_customer_change','salon_change','accepted_late_customer_request', 'source_deadline_late','destination_last_minute_staff_review', 'auto_confirm_disabled_staff_review','staff_alternative','staff_partial_change', 'staff_capacity_override' ))` · 20260728133020

### TABLE0010

**`public.booking_customer_contact_events`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · [TRIGGER0007](functions/triggers.md#trigger0007).

- Columns · `channel`, `contacted_at`, `id`, `idempotency_key`, `provider_message_id`, `recorded_at`, `recorded_by`, `visit_id`.
- Declared references · `auth.users`, `public.booking_visits`. Generated relationships · `booking_visit_bill_summary`, `booking_visits`.
- Explicit access changes · revoke all public, anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `visit_id uuid not null references public.booking_visits(id)` · 20260726144002
- `channel text not null check (channel in ('website','whatsapp','phone','email','in_person'))` · 20260726144002
- `recorded_by uuid references auth.users(id)` · 20260726144002
- `idempotency_key text not null unique` · 20260726144002
- `check (channel <> 'whatsapp' or provider_message_id is not null)` · 20260726144002

### TABLE0011

**`public.booking_denials`** · `supabase/migrations/20260702181000_booking_denials.sql`

RLS · enabled · 20260702181000. Policies · [POLICY0009](functions/policies.md#policy0009) [POLICY0010](functions/policies.md#policy0010). Triggers · none indexed.

- Columns · `alternative_shown`, `alternative_taken`, `created_at`, `dog_count`, `human_id`, `id`, `reason_code`, `reason_detail`, `requested_date`, `service`, `size`, `slot`, `source`.
- Declared references · `public.humans`. Generated relationships · `humans`.
- Explicit access changes · grant select authenticated (20260702181000) → revoke all anon (20260702181000).
- Example client references · `src/hooks/useDenialsData.ts`. Test references · `supabase/tests/050_booking_denials.test.sql`, `supabase/tests/222_telemetry_retention.test.sql`, `supabase/tests/286_telemetry_rpc_hardening.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260702181000
- `human_id uuid references public.humans(id) on delete set null` · 20260702181000
- `add constraint booking_denials_reason_code_len_check check (char_length(reason_code) <= 64) not valid` · 20261214120000
- `add constraint booking_denials_source_len_check check (char_length(source) <= 32) not valid` · 20261214120000
- `add constraint booking_denials_slot_len_check check (slot is null or char_length(slot) <= 16) not valid` · 20261214120000
- `add constraint booking_denials_size_len_check check (size is null or char_length(size) <= 16) not valid` · 20261214120000
- `add constraint booking_denials_service_len_check check (service is null or char_length(service) <= 64) not valid` · 20261214120000
- `add constraint booking_denials_reason_detail_len_check check (reason_detail is null or char_length(reason_detail) <= 300) not valid` · 20261214120000

### TABLE0012

**`public.booking_deposit_bank_instruction_versions`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

RLS · enabled · 20260726144001. Policies · none indexed. Triggers · [TRIGGER0008](functions/triggers.md#trigger0008).

- Columns · `account_name`, `account_number`, `id`, `recorded_at`, `recorded_by`, `sort_code`.
- Declared references · `auth.users`. Generated relationships · none matched.
- Explicit access changes · revoke all public (20260726144001) → revoke all anon, authenticated (20260726144001).
- Example client references · not determined. Test references · `src/security/bookingPolicyRulesMigration.test.ts`, `supabase/tests/145_booking_policy_rules.test.sql`, `supabase/tests/172_booking_policy_projections.test.sql`, `supabase/tests/173_staff_booking_policy_projections.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144001
- `account_name text not null check (nullif(trim(account_name),'') is not null)` · 20260726144001
- `sort_code text not null check (sort_code ~ '^[0-9]{2}-[0-9]{2}-[0-9]{2}$')` · 20260726144001
- `account_number text not null check (account_number ~ '^[0-9]{8}$')` · 20260726144001
- `recorded_by uuid references auth.users(id)` · 20260726144001
- `unique (account_name, sort_code, account_number)` · 20260726144001

### TABLE0013

**`public.booking_deposit_money_reconciliations`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · none indexed.

- Columns · `amount_pence`, `human_id`, `id`, `opened_at`, `opened_reason`, `resolution`, `resolution_event_id`, `resolved_at`, `resolved_by`, `state`, `visit_id`.
- Declared references · `auth.users`, `public.booking_financial_ledger`, `public.booking_visits`, `public.humans`. Generated relationships · `booking_financial_ledger`, `booking_visit_bill_summary`, `booking_visits`, `humans`.
- Explicit access changes · revoke all public, anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `supabase/tests/150_visit_deposits_incidents_credits.test.sql`, `supabase/tests/172_booking_policy_projections.test.sql`, `supabase/tests/173_staff_booking_policy_projections.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `visit_id uuid not null references public.booking_visits(id)` · 20260726144002
- `human_id uuid not null references public.humans(id)` · 20260726144002
- `amount_pence integer not null check (amount_pence = 1000)` · 20260726144002
- `state text not null check (state in ('open','resolved'))` · 20260726144002
- `opened_reason text not null check (nullif(trim(opened_reason),'') is not null)` · 20260726144002
- `resolution text check (resolution in ('refund','credit','transfer'))` · 20260726144002
- `resolution_event_id uuid references public.booking_financial_ledger(id)` · 20260726144002
- `resolved_by uuid references auth.users(id)` · 20260726144002
- `foreign key (visit_id, human_id) references public.booking_visits(id, human_id)` · 20260726144002
- `check ((state = 'open') = (resolved_at is null and resolution is null and resolution_event_id is null))` · 20260726144002

### TABLE0014

**`public.booking_deposit_transfer_reservations`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · [TRIGGER0009](functions/triggers.md#trigger0009).

- Columns · `amount_pence`, `applied_at`, `created_at`, `destination_visit_id`, `fallback_source_disposition`, `human_id`, `id`, `released_at`, `source_satisfaction_event_id`, `source_visit_id`, `state`.
- Declared references · `public.booking_financial_ledger`, `public.booking_visits`, `public.humans`. Generated relationships · `booking_financial_ledger`, `booking_visit_bill_summary`, `booking_visits`, `humans`.
- Explicit access changes · revoke all public, anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `src/security/staffVisitRescheduleMigration.test.ts`, `supabase/tests/170_staff_visit_write_commands.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `human_id uuid not null references public.humans(id)` · 20260726144002
- `amount_pence integer not null check (amount_pence = 1000)` · 20260726144002
- `state text not null check (state in ('held','applied','released'))` · 20260726144002
- `fallback_source_disposition text not null check (fallback_source_disposition in ('retain','refund','credit'))` · 20260726144002
- `foreign key (source_visit_id, human_id) references public.booking_visits(id, human_id)` · 20260726144002
- `foreign key (destination_visit_id, human_id) references public.booking_visits(id, human_id)` · 20260726144002
- `check ((state = 'held') = (applied_at is null and released_at is null))` · 20260726144002
- `check ((state = 'applied') = (applied_at is not null and released_at is null))` · 20260726144002
- `check ((state = 'released') = (released_at is not null and applied_at is null))` · 20260726144002
- `add foreign key (source_satisfaction_event_id) references public.booking_financial_ledger(id)` · 20260726144002

### TABLE0015

**`public.booking_events`** · `supabase/migrations/20260520250000_booking_events.sql`

RLS · enabled · 20260520250000. Policies · [POLICY0011](functions/policies.md#policy0011) [POLICY0012](functions/policies.md#policy0012). Triggers · [TRIGGER0010](functions/triggers.md#trigger0010) [TRIGGER0011](functions/triggers.md#trigger0011).

- Columns · `actor_id`, `actor_name`, `actor_role`, `booking_date`, `booking_id`, `cancel_reason`, `committed_at`, `customer_name`, `deadline_at`, `dog_breed`, `dog_name`, `event_type`, `id`, `occurred_at`, `outcome_key`, `policy_code`, `previous_booking_date`, `previous_slot`, `requested_at`, `service`, `slot`, `visit_id`.
- Declared references · `public.booking_policy_versions`, `public.booking_visits`, `public.bookings`. Generated relationships · `booking_policy_versions`, `booking_visit_bill_summary`, `booking_visits`, `bookings`.
- Explicit access changes · no object-specific statement matched.
- Example client references · `src/hooks/useReportsData.ts`, `src/supabase/hooks/useBookingEvents.ts`, `src/supabase/hooks/useOwnerBookingEvents.ts`. Test references · `src/security/legalRiskTranche1Migration.test.ts`, `src/supabase/hooks/useOwnerBookingEvents.component.test.jsx`, `supabase/tests/040_booking_lifecycle_timestamps.test.sql`, `supabase/tests/090_booking_completion_insert.test.sql`, `supabase/tests/115_customer_cancellation_concurrency.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260520250000
- `booking_id uuid references bookings(id) on delete set null` · 20260520250000
- `event_type text not null check (event_type in ('created','rescheduled','cancelled'))` · 20260520250000
- `add column if not exists visit_id uuid references public.booking_visits(id)` · 20260726144006
- `add column if not exists policy_code text references public.booking_policy_versions(code)` · 20260726144006
- `add constraint booking_events_event_type_check check (event_type in ( 'created','rescheduled','cancelled','reconfirmed','completed', 'requested','approved','proposed','declined','withdrawn','confirmed', 'deposit_received','deposit_not_received', 'incident_recorded','incident_waived','credit_changed', 'completion_reopened' ))` · 20260726144006

### TABLE0016

**`public.booking_financial_ledger`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · [TRIGGER0012](functions/triggers.md#trigger0012).

- Columns · `actual_paid_at`, `amount_pence`, `bank_reference`, `due_at`, `event_kind`, `human_id`, `id`, `idempotency_key`, `reason`, `recorded_at`, `recorded_by`, `refund_calendar_coverage_id`, `refund_calendar_source`, `refund_deadline_basis`, `refund_origin`, `related_visit_id`, `settles_event_id`, `visit_id`.
- Declared references · `auth.users`, `public.booking_financial_ledger`, `public.booking_refund_calendar_coverage`, `public.booking_visits`, `public.humans`. Generated relationships · `booking_financial_ledger`, `booking_refund_calendar_coverage`, `booking_visit_bill_summary`, `booking_visits`, `humans`.
- Explicit access changes · revoke all anon, authenticated (20260726144002) → revoke all public, anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `supabase/tests/150_visit_deposits_incidents_credits.test.sql`, `supabase/tests/155_customer_visit_commands.test.sql`, `supabase/tests/160_staff_visit_policy_commands.test.sql`, `supabase/tests/170_staff_visit_write_commands.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `human_id uuid not null references public.humans(id)` · 20260726144002
- `visit_id uuid references public.booking_visits(id)` · 20260726144002
- `related_visit_id uuid references public.booking_visits(id)` · 20260726144002
- `event_kind text not null check (event_kind in ( 'deposit_received','deposit_transferred','deposit_retained','service_prepayment_transferred', 'refund_due','refund_paid','refund_cancelled','credit_issued','credit_reserved', 'credit_released','credit_applied' ))` · 20260726144002
- `amount_pence integer not null check (amount_pence > 0)` · 20260726144002
- `idempotency_key text not null unique` · 20260726144002
- `settles_event_id uuid references public.booking_financial_ledger(id)` · 20260726144002
- `refund_origin text check (refund_origin in ('deposit','account_credit','service_prepayment'))` · 20260726144002
- `refund_deadline_basis text check (refund_deadline_basis in ('deposit_working_days','staff_explicit'))` · 20260726144002
- `recorded_by uuid references auth.users(id)` · 20260726144002
- `check ( (event_kind = 'refund_due') = (due_at is not null and refund_origin is not null and refund_deadline_basis is not null) )` · 20260726144002
- `check ( event_kind <> 'refund_due' or ( refund_deadline_basis = 'deposit_working_days' and refund_origin in ('deposit','account_credit') and refund_calendar_source is not null and refund_calendar_coverage_id is not null ) or ( refund_deadline_basis = 'staff_explicit' and refund_origin = 'service_prepayment' and refund_calendar_source is null and refund_calendar_coverage_id is null ) )` · 20260726144002
- `check ( (event_kind in ('refund_paid','refund_cancelled')) = (settles_event_id is not null) )` · 20260726144002
- `check ((event_kind = 'refund_paid') = (actual_paid_at is not null and nullif(trim(bank_reference),'') is not null))` · 20260726144002
- `check (event_kind = 'refund_due' or refund_calendar_source is null)` · 20260726144002
- `check (event_kind = 'refund_due' or refund_calendar_coverage_id is null)` · 20260726144002
- `check (event_kind = 'refund_due' or refund_origin is null)` · 20260726144002
- `check (event_kind = 'refund_due' or refund_deadline_basis is null)` · 20260726144002
- `check (event_kind = 'refund_paid' or (actual_paid_at is null and bank_reference is null))` · 20260726144002
- `foreign key (visit_id, human_id) references public.booking_visits(id, human_id)` · 20260726144002
- `foreign key (related_visit_id, human_id) references public.booking_visits(id, human_id)` · 20260726144002
- `add constraint booking_financial_ledger_coverage_fk foreign key (refund_calendar_coverage_id) references public.booking_refund_calendar_coverage(id)` · 20260726144002

### TABLE0017

**`public.booking_funnel_events`** · `supabase/migrations/20260704120000_booking_funnel_events.sql`

RLS · enabled · 20260704120000. Policies · [POLICY0013](functions/policies.md#policy0013) [POLICY0014](functions/policies.md#policy0014). Triggers · none indexed.

- Columns · `blocked_reason`, `created_at`, `dog_count`, `failure_code`, `failure_detail`, `human_id`, `id`, `occurred_at`, `session_id`, `step`, `step_index`.
- Declared references · `public.humans`. Generated relationships · `humans`.
- Explicit access changes · grant select authenticated (20260704120000) → revoke all anon (20260704120000).
- Example client references · `src/hooks/useFunnelData.ts`. Test references · `supabase/tests/070_booking_funnel.test.sql`, `supabase/tests/222_telemetry_retention.test.sql`, `supabase/tests/286_telemetry_rpc_hardening.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260704120000
- `human_id uuid references public.humans(id) on delete set null` · 20260704120000
- `add constraint booking_funnel_events_blocked_reason_check check ( blocked_reason is null or blocked_reason in ( 'no_dogs_on_file', 'no_eligible_dogs', 'no_open_days_in_first_page' ) )` · 20260830203000
- `add constraint booking_funnel_events_failure_code_check check ( failure_code is null or failure_code in ( 'gate_rejected', 'reschedule_rule', 'slot_taken_recheck', 'network_failed', 'server_error', 'unknown' ) )` · 20260830223000
- `add constraint booking_funnel_events_step_len_check check (char_length(step) <= 64) not valid` · 20261214120000
- `add constraint booking_funnel_events_failure_detail_len_check check (failure_detail is null or char_length(failure_detail) <= 300) not valid` · 20261214120000

### TABLE0018

**`public.booking_late_deposit_satisfaction_requests`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · none indexed.

- Columns · `amount_pence`, `decided_at`, `decided_by`, `decision_reason`, `due_at_snapshot`, `human_id`, `id`, `requested_at`, `reservation_id`, `source_kind`, `state`, `terms_accepted_at`, `terms_publication_id`, `visit_id`.
- Declared references · `auth.users`, `public.booking_terms_publication_versions`, `public.booking_visits`, `public.humans`. Generated relationships · `booking_terms_publication_versions`, `booking_visit_bill_summary`, `booking_visits`, `humans`.
- Explicit access changes · revoke all public, anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `visit_id uuid not null references public.booking_visits(id)` · 20260726144002
- `human_id uuid not null references public.humans(id)` · 20260726144002
- `source_kind text not null check (source_kind in ('reserved_credit','reserved_transfer'))` · 20260726144002
- `amount_pence integer not null check (amount_pence = 1000)` · 20260726144002
- `terms_publication_id uuid not null references public.booking_terms_publication_versions(id)` · 20260726144002
- `state text not null check (state in ('pending','accepted','declined'))` · 20260726144002
- `decided_by uuid references auth.users(id)` · 20260726144002
- `foreign key (visit_id, human_id) references public.booking_visits(id, human_id)` · 20260726144002
- `check ((state = 'pending') = (decided_at is null))` · 20260726144002

### TABLE0019

**`public.booking_legacy_money_audit`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · [TRIGGER0013](functions/triggers.md#trigger0013).

- Columns · `actor`, `after_state`, `before_state`, `classification`, `created_at`, `evidence`, `id`, `idempotency_key`, `reason`, `row_set_hash`, `visit_id`.
- Declared references · `public.booking_visits`. Generated relationships · `booking_visit_bill_summary`, `booking_visits`.
- Explicit access changes · revoke all public (20260726144002) → revoke all anon, authenticated (20260726144002).
- Example client references · not determined. Test references · no direct test reference located.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `visit_id uuid not null references public.booking_visits(id)` · 20260726144002
- `classification text not null check (classification in ( 'no_deposit','awaiting_10_deposit','received_10_deposit','service_prepayment','received_liability' ))` · 20260726144002
- `reason text not null check (nullif(trim(reason),'') is not null)` · 20260726144002
- `idempotency_key uuid not null unique` · 20260726144002

### TABLE0020

**`public.booking_lineages`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

RLS · enabled · 20260726144000. Policies · none indexed. Triggers · [TRIGGER0014](functions/triggers.md#trigger0014).

- Columns · `created_at`, `human_id`, `id`, `self_service_reschedule_count`, `updated_at`.
- Declared references · `public.humans`. Generated relationships · `humans`.
- Explicit access changes · revoke all public (20260726144000) → revoke all anon, authenticated (20260726144000).
- Example client references · not determined. Test references · `supabase/tests/140_booking_visit_foundation.test.sql`, `supabase/tests/150_visit_deposits_incidents_credits.test.sql`, `supabase/tests/155_customer_visit_commands.test.sql`, `supabase/tests/160_staff_visit_policy_commands.test.sql`, `supabase/tests/165_visit_policy_events.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144000
- `human_id uuid not null references public.humans(id)` · 20260726144000
- `self_service_reschedule_count smallint not null default … check (self_service_reschedule_count between 0 and 3)` · 20260726144000
- `unique (id, human_id)` · 20260726144000

### TABLE0021

**`public.booking_payment_history`** · `supabase/migrations/20260927160000_booking_payment_history.sql`

RLS · enabled · 20260927160000. Policies · [POLICY0015](functions/policies.md#policy0015) [POLICY0016](functions/policies.md#policy0016). Triggers · none indexed.

- Columns · `actor_id`, `actor_role`, `after_values`, `before_values`, `booking_id`, `id`, `operation`, `reason`, `recorded_at`, `restored_from`.
- Declared references · `public.booking_payment_history`. Generated relationships · `booking_payment_history`.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20260927160000) → grant select authenticated, service_role (20260927160000).
- Example client references · `src/supabase/hooks/useBookingPaymentHistory.ts`. Test references · `src/supabase/hooks/useBookingPaymentHistory.component.test.tsx`, `supabase/tests/230_booking_payment_history.test.sql`, `supabase/tests/275_ios_customer_confirm_payment_reschedule.test.sql`.
- Constraint evidence in migration order after named drops
- `id bigint generated always as identity primary key` · 20260927160000
- `operation text not null check (operation in ('insert', 'update', 'delete'))` · 20260927160000
- `restored_from bigint references public.booking_payment_history(id)` · 20260927160000
- `check ((operation = 'insert' and before_values is null and after_values is not null) or (operation = 'update' and before_values is not null and after_values is not null) or (operation = 'delete' and before_values is not null and after_values is null))` · 20260927160000
- `check ((restored_from is null and reason is null) or (operation = 'update' and restored_from is not null and reason is not null and length(btrim(reason)) between 1 and 500))` · 20260927160000

### TABLE0022

**`public.booking_policy_audit`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · [TRIGGER0015](functions/triggers.md#trigger0015).

- Columns · `action`, `actor_id`, `actor_scope`, `detail`, `human_id`, `id`, `occurred_at`, `reason`, `visit_id`.
- Declared references · `auth.users`, `public.booking_visits`, `public.humans`. Generated relationships · `booking_visit_bill_summary`, `booking_visits`, `humans`.
- Explicit access changes · revoke all public, anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `supabase/tests/170_staff_visit_write_commands.test.sql`, `supabase/tests/172_booking_policy_projections.test.sql`, `supabase/tests/173_staff_booking_policy_projections.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `visit_id uuid references public.booking_visits(id)` · 20260726144002
- `human_id uuid references public.humans(id)` · 20260726144002
- `actor_id uuid references auth.users(id)` · 20260726144002
- `actor_scope text not null check (actor_scope in ('customer','staff','service','system'))` · 20260726144002

### TABLE0023

**`public.booking_policy_incident_audit`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · [TRIGGER0016](functions/triggers.md#trigger0016).

- Columns · `action`, `actor_id`, `id`, `incident_id`, `occurred_at`, `reason`.
- Declared references · `auth.users`, `public.booking_policy_incidents`. Generated relationships · `booking_policy_incidents`.
- Explicit access changes · revoke all public, anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `incident_id uuid not null references public.booking_policy_incidents(id)` · 20260726144002
- `action text not null check (action in ('recorded','waived','unwaived','corrected'))` · 20260726144002
- `actor_id uuid not null references auth.users(id)` · 20260726144002

### TABLE0024

**`public.booking_policy_incidents`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · [POLICY0017](functions/policies.md#policy0017). Triggers · none indexed.

- Columns · `appointment_date`, `human_id`, `id`, `kind`, `reason`, `recorded_at`, `recorded_by`, `revision`, `visit_id`, `waived_at`, `waived_by`, `waiver_reason`.
- Declared references · `auth.users`, `public.booking_visits`, `public.humans`. Generated relationships · `booking_visit_bill_summary`, `booking_visits`, `humans`.
- Explicit access changes · revoke all anon, authenticated (20260726144002) → revoke all public, anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `supabase/tests/150_visit_deposits_incidents_credits.test.sql`, `supabase/tests/155_customer_visit_commands.test.sql`, `supabase/tests/160_staff_visit_policy_commands.test.sql`, `supabase/tests/170_staff_visit_write_commands.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `revision integer not null default … check (revision > 0)` · 20260726144002
- `visit_id uuid not null unique` · 20260726144002
- `human_id uuid not null references public.humans(id)` · 20260726144002
- `kind text not null check (kind in ('late_cancellation','late_reschedule','no_show','late_arrival_unserviceable','late_partial_change'))` · 20260726144002
- `recorded_by uuid not null references auth.users(id)` · 20260726144002
- `waived_by uuid references auth.users(id)` · 20260726144002
- `check ((waived_at is null) = (waived_by is null))` · 20260726144002
- `check (waived_at is null or nullif(trim(waiver_reason),'') is not null)` · 20260726144002
- `foreign key (visit_id, human_id) references public.booking_visits(id, human_id)` · 20260726144002

### TABLE0025

**`public.booking_policy_settings`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

RLS · enabled · 20260726144001. Policies · none indexed. Triggers · none indexed.

- Columns · `allow_customer_cancellations`, `allow_customer_rescheduling`, `allow_repeat_booking`, `auto_confirm`, `bank_account_name`, `bank_account_number`, `bank_sort_code`, `booking_horizon_days`, `current_bank_instruction_id`, `current_terms_publication_id`, `customer_intake_enabled`, `deposit_hold_hours`, `show_customer_history`, `singleton`, `terms_url`, `updated_at`, `updated_by`.
- Declared references · `auth.users`, `public.booking_deposit_bank_instruction_versions`, `public.booking_terms_publication_versions`. Generated relationships · `booking_deposit_bank_instruction_versions`, `booking_terms_publication_versions`.
- Explicit access changes · revoke all public (20260726144001) → revoke all anon, authenticated (20260726144001).
- Example client references · `supabase/functions/whatsapp-agent/handler.ts`. Test references · `src/security/bookingPolicyRulesMigration.test.ts`, `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`, `supabase/tests/110_customer_cancellation.test.sql`, `supabase/tests/145_booking_policy_rules.test.sql`, `supabase/tests/155_customer_visit_commands.test.sql`.
- Constraint evidence in migration order after named drops
- `singleton boolean primary key default … check (singleton)` · 20260726144001
- `booking_horizon_days integer not null default … check (booking_horizon_days between 1 and 730)` · 20260726144001
- `deposit_hold_hours smallint not null default … check (deposit_hold_hours in (6,12,24,36,48))` · 20260726144001
- `current_bank_instruction_id uuid references public.booking_deposit_bank_instruction_versions(id)` · 20260726144001
- `current_terms_publication_id uuid references public.booking_terms_publication_versions(id)` · 20260726144001
- `updated_by uuid references auth.users(id)` · 20260726144001
- `check ( (bank_account_name is null and bank_sort_code is null and bank_account_number is null) or (bank_account_name is not null and bank_sort_code is not null and bank_account_number is not null and nullif(trim(bank_account_name),'') is not null and bank_sort_code ~ '^[0-9]{2}-[0-9]{2}-[0-9]{2}$' and bank_account_number ~ '^[0-9]{8}$') )` · 20260726144001

### TABLE0026

**`public.booking_policy_settings_audit`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

RLS · enabled · 20260726144001. Policies · none indexed. Triggers · [TRIGGER0017](functions/triggers.md#trigger0017).

- Columns · `action`, `actor_id`, `after_state`, `before_state`, `id`, `occurred_at`, `reason`.
- Declared references · `auth.users`. Generated relationships · none matched.
- Explicit access changes · revoke all public (20260726144001) → revoke all anon, authenticated (20260726144001).
- Example client references · not determined. Test references · `src/security/bookingPolicyRulesMigration.test.ts`, `supabase/tests/145_booking_policy_rules.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144001
- `action text not null check (action in ('update_booking_rules','set_customer_booking_intake_enabled'))` · 20260726144001
- `actor_id uuid references auth.users(id)` · 20260726144001

### TABLE0027

**`public.booking_policy_versions`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

RLS · enabled · 20260726144000. Policies · none indexed. Triggers · [TRIGGER0018](functions/triggers.md#trigger0018).

- Columns · `change_rule`, `code`, `created_at`, `effective_at`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public (20260726144000) → revoke all anon, authenticated (20260726144000).
- Example client references · not determined. Test references · `src/security/bookingPolicyRulesMigration.test.ts`, `supabase/tests/140_booking_visit_foundation.test.sql`, `supabase/tests/145_booking_policy_rules.test.sql`, `supabase/tests/150_visit_deposits_incidents_credits.test.sql`, `supabase/tests/155_customer_visit_commands.test.sql`.
- Constraint evidence in migration order after named drops
- `code text primary key` · 20260726144000
- `change_rule text not null check (change_rule in ('rolling_24h','previous_day_1500'))` · 20260726144000
- `check ( case when code = 'legacy_24h' then effective_at is not null and effective_at = '-infinity'::timestamptz else true end )` · 20260726144000

### TABLE0028

**`public.booking_refund_calendar_coverage`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · none indexed.

- Columns · `calendar_source`, `calendar_version`, `covers_from`, `covers_to`, `id`, `recorded_at`, `recorded_by`.
- Declared references · `auth.users`. Generated relationships · none matched.
- Explicit access changes · revoke all public (20260726144002) → revoke all anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `supabase/tests/150_visit_deposits_incidents_credits.test.sql`, `supabase/tests/168_refund_calendar_coverage.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `recorded_by uuid references auth.users(id)` · 20260726144002
- `check (covers_to >= covers_from)` · 20260726144002
- `unique (calendar_source, calendar_version, covers_from, covers_to)` · 20260726144002

### TABLE0029

**`public.booking_refund_non_working_days`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · none indexed.

- Columns · `calendar_source`, `holiday_date`, `label`, `recorded_at`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public (20260726144002) → revoke all anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `supabase/tests/168_refund_calendar_coverage.test.sql`.
- Constraint evidence in migration order after named drops
- `holiday_date date primary key` · 20260726144002
- `label text not null check (nullif(trim(label),'') is not null)` · 20260726144002

### TABLE0030

**`public.booking_service_prepayment_reconciliations`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · none indexed.

- Columns · `amount_pence`, `evidence`, `human_id`, `id`, `obligation_event_id`, `opened_at`, `opened_reason`, `resolution_reason`, `resolved_at`, `resolved_by`, `state`, `target_visit_id`, `visit_id`.
- Declared references · `auth.users`, `public.booking_financial_ledger`, `public.booking_visits`, `public.humans`. Generated relationships · `booking_financial_ledger`, `booking_visit_bill_summary`, `booking_visits`, `humans`.
- Explicit access changes · revoke all public, anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `src/security/bookingVisitRowRevisionMigration.test.ts`, `supabase/tests/170_staff_visit_write_commands.test.sql`, `supabase/tests/173_staff_booking_policy_projections.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `visit_id uuid not null references public.booking_visits(id)` · 20260726144002
- `human_id uuid not null references public.humans(id)` · 20260726144002
- `amount_pence integer not null check (amount_pence > 0)` · 20260726144002
- `state text not null check (state in ('open','refund_due','transferred','closed'))` · 20260726144002
- `target_visit_id uuid references public.booking_visits(id)` · 20260726144002
- `obligation_event_id uuid references public.booking_financial_ledger(id)` · 20260726144002
- `opened_reason text not null check (nullif(trim(opened_reason),'') is not null)` · 20260726144002
- `resolved_by uuid references auth.users(id)` · 20260726144002
- `foreign key (visit_id, human_id) references public.booking_visits(id, human_id)` · 20260726144002
- `foreign key (target_visit_id, human_id) references public.booking_visits(id, human_id)` · 20260726144002
- `check ((state = 'open') = (resolved_at is null))` · 20260726144002
- `check (state <> 'transferred' or target_visit_id is not null)` · 20260726144002
- `check (state <> 'refund_due' or obligation_event_id is not null)` · 20260726144002

### TABLE0031

**`public.booking_terms_publication_versions`** · `supabase/migrations/20260726144001_authoritative_booking_policy_rules.sql`

RLS · enabled · 20260726144001. Policies · none indexed. Triggers · [TRIGGER0019](functions/triggers.md#trigger0019).

- Columns · `approved_content_sha256`, `id`, `public_url`, `published_at`, `recorded_at`, `recorded_by`, `version_label`.
- Declared references · `auth.users`. Generated relationships · none matched.
- Explicit access changes · revoke all public (20260726144001) → revoke all anon, authenticated (20260726144001).
- Example client references · not determined. Test references · `src/security/bookingPolicyRulesMigration.test.ts`, `supabase/tests/172_booking_policy_projections.test.sql`, `supabase/tests/173_staff_booking_policy_projections.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144001
- `public_url text not null check (smarter_dog_private.is_valid_booking_terms_url(public_url))` · 20260726144001
- `version_label text not null check (nullif(trim(version_label),'') is not null)` · 20260726144001
- `approved_content_sha256 text not null check (approved_content_sha256 ~ '^[0-9a-f]{64}$')` · 20260726144001
- `recorded_by uuid not null references auth.users(id)` · 20260726144001
- `unique (public_url, version_label, approved_content_sha256)` · 20260726144001

### TABLE0032

**`public.booking_visit_backfill_reconciliation_audit`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

RLS · enabled · 20260726144000. Policies · none indexed. Triggers · [TRIGGER0020](functions/triggers.md#trigger0020).

- Columns · `action`, `actor`, `after_state`, `before_state`, `created_at`, `id`, `idempotency_key`, `payload`, `reason`, `review_key`, `row_set_hash`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public (20260726144000) → revoke all anon, authenticated (20260726144000).
- Example client references · not determined. Test references · `supabase/tests/140_booking_visit_foundation.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144000
- `action text not null check (action in ( 'split_visit','merge_singletons','exclude_terminal_children','set_commercial_state' ))` · 20260726144000
- `reason text not null check (nullif(trim(reason),'') is not null)` · 20260726144000
- `idempotency_key uuid not null unique` · 20260726144000

### TABLE0033

**`public.booking_visit_deposits`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · [TRIGGER0021](functions/triggers.md#trigger0021) [TRIGGER0022](functions/triggers.md#trigger0022).

- Columns · `amount_pence`, `bank_instruction_id`, `bank_received_at`, `customer_payment_reference`, `disposition_event_id`, `due_at`, `exemption_reason`, `origin`, `recorded_at`, `recorded_by`, `requirement_decided_at`, `requirement_reason`, `satisfaction_event_id`, `satisfaction_source`, `staff_verification_reference`, `state`, `terms_accepted_at`, `terms_publication_id`, `updated_at`, `visit_id`.
- Declared references · `auth.users`, `public.booking_deposit_bank_instruction_versions`, `public.booking_financial_ledger`, `public.booking_terms_publication_versions`, `public.booking_visits`. Generated relationships · `booking_deposit_bank_instruction_versions`, `booking_financial_ledger`, `booking_terms_publication_versions`, `booking_visit_bill_summary`, `booking_visits`.
- Explicit access changes · revoke all anon, authenticated (20260726144002) → revoke all public, anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `supabase/functions/_shared/recipients.test.ts`, `supabase/tests/150_visit_deposits_incidents_credits.test.sql`, `supabase/tests/155_customer_visit_commands.test.sql`, `supabase/tests/160_staff_visit_policy_commands.test.sql`.
- Constraint evidence in migration order after named drops
- `visit_id uuid primary key references public.booking_visits(id)` · 20260726144002
- `origin text not null check (origin in ('legacy_import','visit_v1'))` · 20260726144002
- `state text not null check (state in ( 'not_required','awaiting_terms','awaiting_payment','received', 'received_liability','not_received','reconciliation_required' ))` · 20260726144002
- `amount_pence integer not null default … check (amount_pence = 1000)` · 20260726144002
- `bank_instruction_id uuid references public.booking_deposit_bank_instruction_versions(id)` · 20260726144002
- `satisfaction_source text check (satisfaction_source in ('bank','credit','transfer','legacy_import'))` · 20260726144002
- `recorded_by uuid references auth.users(id)` · 20260726144002
- `terms_publication_id uuid references public.booking_terms_publication_versions(id)` · 20260726144002
- `check ( state = 'reconciliation_required' or (state = 'not_required' and due_at is null and bank_received_at is null) or (state in ('awaiting_terms','awaiting_payment') and due_at is not null and nullif(trim(requirement_reason),'') is not null and bank_received_at is null and recorded_at is null) or (state = 'received' and satisfaction_source is not null and satisfaction_event_id is not null and recorded_at is not null and (origin = 'legacy_import' or recorded_by is not null) and ((satisfaction_source = 'bank' and bank_received_at is not null) or (satisfaction_source = 'credit' and bank_received_at is null) or (satisfaction_source = 'transfer' and bank_received_at is null) or satisfaction_source = 'legacy_import')) or (state = 'received_liability' and satisfaction_source = 'bank' and satisfaction_event_id is not null and bank_received_at is not null and recorded_at is not null and recorded_by is not null) or (state = 'not_received' and recorded_at is not null and (origin = 'legacy_import' or recorded_by is not null)) )` · 20260726144002
- `check (state in ('received','received_liability') or (satisfaction_source is null and satisfaction_event_id is null and disposition_event_id is null))` · 20260726144002
- `check (state = 'received_liability' or disposition_event_id is null)` · 20260726144002
- `check (state in ('not_required','reconciliation_required') or (origin = 'legacy_import' and state in ('received','received_liability','not_received')) or bank_instruction_id is not null)` · 20260726144002
- `check ( origin = 'legacy_import' or state not in ('awaiting_terms','awaiting_payment','received') or terms_publication_id is not null )` · 20260726144002
- `check ( origin = 'legacy_import' or state not in ('awaiting_payment','received') or terms_accepted_at is not null )` · 20260726144002
- `add foreign key (satisfaction_event_id) references public.booking_financial_ledger(id)` · 20260726144002
- `add foreign key (disposition_event_id) references public.booking_financial_ledger(id)` · 20260726144002

### TABLE0034

**`public.booking_visit_service_payments`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · [TRIGGER0023](functions/triggers.md#trigger0023).

- Columns · `actual_paid_at`, `amount_pence`, `bill_revision`, `human_id`, `id`, `idempotency_key`, `payment_method`, `reason`, `recorded_at`, `recorded_by`, `reference`, `visit_id`.
- Declared references · `auth.users`, `public.booking_visits`, `public.humans`. Generated relationships · `booking_visit_bill_summary`, `booking_visits`, `humans`.
- Explicit access changes · revoke all public, anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `supabase/tests/173_staff_booking_policy_projections.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `visit_id uuid not null references public.booking_visits(id)` · 20260726144002
- `human_id uuid not null references public.humans(id)` · 20260726144002
- `bill_revision integer not null check (bill_revision > 0)` · 20260726144002
- `amount_pence integer not null check (amount_pence > 0)` · 20260726144002
- `recorded_by uuid references auth.users(id)` · 20260726144002
- `idempotency_key text not null unique` · 20260726144002
- `foreign key (visit_id, human_id) references public.booking_visits(id, human_id)` · 20260726144002

### TABLE0035

**`public.booking_visits`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

RLS · enabled · 20260726144000. Policies · [POLICY0018](functions/policies.md#policy0018). Triggers · [TRIGGER0024](functions/triggers.md#trigger0024) [TRIGGER0025](functions/triggers.md#trigger0025) [TRIGGER0026](functions/triggers.md#trigger0026) [TRIGGER0027](functions/triggers.md#trigger0027) [TRIGGER0028](functions/triggers.md#trigger0028) [TRIGGER0029](functions/triggers.md#trigger0029) [TRIGGER0030](functions/triggers.md#trigger0030) [TRIGGER0031](functions/triggers.md#trigger0031).

- Columns · `approval_state`, `booking_date`, `cancelled_at`, `commercial_eligibility_at`, `completed_at`, `confirmation_state`, `confirmed_at`, `continues_cancelled_visit_id`, `created_at`, `customer_change_deadline_at`, `eligibility_policy_code`, `human_id`, `id`, `is_last_minute`, `legacy_compat_key`, `lifecycle_state`, `lineage_id`, `policy_code`, `requested_at`, `revision`, `row_revision`, `runtime_generation`, `source`, `supersedes_visit_id`, `terms_acknowledgement`, `terms_notice_at`, `terms_notice_by`, `terms_notice_method`, `terms_publication_id`, `updated_at`.
- Declared references · `auth.users`, `public.booking_lineages`, `public.booking_policy_versions`, `public.booking_terms_publication_versions`, `public.booking_visits`, `public.humans`. Generated relationships · `booking_lineages`, `booking_policy_versions`, `booking_terms_publication_versions`, `booking_visit_bill_summary`, `booking_visits`, `humans`.
- Explicit access changes · revoke all public (20260726144000) → revoke all anon, authenticated (20260726144000).
- Example client references · `supabase/functions/notify-booking-cancelled/handler.ts`. Test references · `src/security/bookingPolicyCustomerReviewMigration.test.ts`, `src/security/bookingVisitFoundationMigration.test.ts`, `supabase/tests/140_booking_visit_foundation.test.sql`, `supabase/tests/145_booking_policy_rules.test.sql`, `supabase/tests/150_visit_deposits_incidents_credits.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144000
- `human_id uuid not null references public.humans(id)` · 20260726144000
- `revision smallint not null default … check (revision > 0)` · 20260726144000
- `row_revision integer not null default … check (row_revision > 0)` · 20260726144000
- `policy_code text references public.booking_policy_versions(code)` · 20260726144000
- `eligibility_policy_code text references public.booking_policy_versions(code)` · 20260726144000
- `runtime_generation text not null default … check (runtime_generation in ('legacy_compat','visit_v1'))` · 20260726144000
- `supersedes_visit_id uuid references public.booking_visits(id)` · 20260726144000
- `continues_cancelled_visit_id uuid references public.booking_visits(id)` · 20260726144000
- `constraint booking_visits_lifecycle_check check (lifecycle_state in ( 'active','superseded','cancelled','withdrawn','declined','completed' ))` · 20260726144000
- `constraint booking_visits_approval_check check (approval_state in ( 'not_required','waiting_staff','approved','alternative_pending' ))` · 20260726144000
- `constraint booking_visits_confirmation_state_check check ( confirmation_state in ('unconfirmed','confirmed') )` · 20260726144000
- `constraint booking_visits_eligibility_snapshot_check check ( (commercial_eligibility_at is null) = (eligibility_policy_code is null) )` · 20260726144000
- `constraint booking_visits_legacy_key_check check ( runtime_generation <> 'legacy_compat' or nullif(trim(legacy_compat_key),'') is not null )` · 20260726144000
- `constraint booking_visits_confirmation_check check ( (confirmation_state = 'confirmed' and confirmed_at is not null and policy_code is not null) or (confirmation_state = 'unconfirmed' and confirmed_at is null and policy_code is null) )` · 20260726144000
- `constraint booking_visits_one_predecessor_kind check ( num_nonnulls(supersedes_visit_id, continues_cancelled_visit_id) <= 1 )` · 20260726144000
- `unique (id, human_id)` · 20260726144000
- `foreign key (lineage_id, human_id) references public.booking_lineages(id, human_id)` · 20260726144000
- `add column if not exists terms_publication_id uuid references public.booking_terms_publication_versions(id)` · 20260726144001
- `add column if not exists terms_acknowledgement text not null default … check (terms_acknowledgement in ('not_recorded','staff_notice','customer_accepted'))` · 20260726144008
- `add column if not exists terms_notice_method text check (terms_notice_method in ('in_person','phone','whatsapp','email','other'))` · 20260726144009
- `add column if not exists terms_notice_by uuid references auth.users(id)` · 20260726144009
- `add constraint booking_visits_terms_notice_complete check ( (terms_acknowledgement = 'staff_notice' and terms_notice_method is not null and terms_notice_at is not null and terms_notice_by is not null) or (terms_acknowledgement <> 'staff_notice' and terms_notice_method is null and terms_notice_at is null and terms_notice_by is null) )` · 20260726144009

### TABLE0036

**`public.bookings`** · `supabase/migrations/20260330095121_initial_schema.sql`

RLS · enabled · 20260330095231. Policies · [POLICY0019](functions/policies.md#policy0019) [POLICY0020](functions/policies.md#policy0020) [POLICY0021](functions/policies.md#policy0021) [POLICY0022](functions/policies.md#policy0022) [POLICY0023](functions/policies.md#policy0023) [POLICY0024](functions/policies.md#policy0024). Triggers · [TRIGGER0032](functions/triggers.md#trigger0032) [TRIGGER0033](functions/triggers.md#trigger0033) [TRIGGER0034](functions/triggers.md#trigger0034) [TRIGGER0035](functions/triggers.md#trigger0035) [TRIGGER0036](functions/triggers.md#trigger0036) [TRIGGER0037](functions/triggers.md#trigger0037) [TRIGGER0038](functions/triggers.md#trigger0038) [TRIGGER0039](functions/triggers.md#trigger0039) [TRIGGER0040](functions/triggers.md#trigger0040) [TRIGGER0041](functions/triggers.md#trigger0041) [TRIGGER0042](functions/triggers.md#trigger0042) [TRIGGER0043](functions/triggers.md#trigger0043) [TRIGGER0044](functions/triggers.md#trigger0044) [TRIGGER0045](functions/triggers.md#trigger0045) [TRIGGER0046](functions/triggers.md#trigger0046) [TRIGGER0047](functions/triggers.md#trigger0047) [TRIGGER0048](functions/triggers.md#trigger0048) [TRIGGER0049](functions/triggers.md#trigger0049) [TRIGGER0050](functions/triggers.md#trigger0050) [TRIGGER0051](functions/triggers.md#trigger0051) [TRIGGER0052](functions/triggers.md#trigger0052) [TRIGGER0053](functions/triggers.md#trigger0053) [TRIGGER0054](functions/triggers.md#trigger0054) [TRIGGER0055](functions/triggers.md#trigger0055) [TRIGGER0056](functions/triggers.md#trigger0056) [TRIGGER0057](functions/triggers.md#trigger0057) [TRIGGER0058](functions/triggers.md#trigger0058) [TRIGGER0059](functions/triggers.md#trigger0059) [TRIGGER0060](functions/triggers.md#trigger0060) [TRIGGER0061](functions/triggers.md#trigger0061) [TRIGGER0062](functions/triggers.md#trigger0062) [TRIGGER0063](functions/triggers.md#trigger0063) [TRIGGER0064](functions/triggers.md#trigger0064) [TRIGGER0065](functions/triggers.md#trigger0065) [TRIGGER0066](functions/triggers.md#trigger0066) [TRIGGER0067](functions/triggers.md#trigger0067) [TRIGGER0068](functions/triggers.md#trigger0068) [TRIGGER0069](functions/triggers.md#trigger0069) [TRIGGER0070](functions/triggers.md#trigger0070) [TRIGGER0071](functions/triggers.md#trigger0071) [TRIGGER0072](functions/triggers.md#trigger0072).

- Columns · `addons`, `booking_date`, `breed_snapshot`, `cancel_reason`, `cancellation_cause`, `cancellation_event_id`, `chain_id`, `checked_in_at`, `completed_at`, `confirmation_channel`, `confirmed`, `created_at`, `created_by_id`, `created_by_name`, `created_by_role`, `deposit_amount`, `deposit_due_by`, `deposit_received_at`, `deposit_reference`, `deposit_required`, `dog_id`, `dog_name_snapshot`, `group_id`, `id`, `notes`, `notify_human_ids`, `owner_name_snapshot`, `paid_amount`, `paid_at`, `payment`, `payment_method`, `pickup_by_id`, `price_override`, `ready_at`, `reminder_confirmed_at`, `reminder_confirmed_source`, `service`, `size`, `slot`, `source`, `staff_capacity_override`, `staff_capacity_override_at`, `staff_capacity_override_by`, `staff_revision`, `status`, `updated_at`, `visit_id`, `visit_membership_state`, `whatsapp_conversation_id`, `whatsapp_message_id`.
- Declared references · `auth.users`, `public.booking_visits`, `public.dogs`, `public.humans`, `public.whatsapp_conversations`, `public.whatsapp_messages`. Generated relationships · `booking_visit_bill_summary`, `booking_visits`, `dogs`, `humans`, `whatsapp_conversations`, `whatsapp_messages`.
- Explicit access changes · revoke delete authenticated (20260512000000) → grant delete authenticated (20260518180000).
- Example client references · `ios/SmarterDog/SupabaseBookingClient.swift`, `ios/SmarterDog/SupabaseHomeClient.swift`, `ios/SmarterDog/SupabaseStaffDayClient.swift`, `ios/SmarterDog/SupabaseStaffDiaryClient.swift`, `mcp/customerTools.ts`. Test references · `e2e-bootprobe/boot-request-order.spec.ts`, `e2e-customer/new-booking.spec.ts`, `e2e/day-stack.spec.ts`, `e2e/settings-tabs.spec.ts`, `e2e/viewport-continuity.spec.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260330095121
- `dog_id uuid not null references dogs(id) on delete cascade` · 20260330095121
- `size text not null check (size in ('small', 'medium', 'large'))` · 20260330095121
- `pickup_by_id uuid references humans(id)` · 20260330095121
- `add column if not exists whatsapp_conversation_id uuid references whatsapp_conversations(id) on delete set null` · 20260513140000
- `add column if not exists whatsapp_message_id uuid references whatsapp_messages(id) on delete set null` · 20260513140000
- `add column if not exists staff_capacity_override_by uuid references auth.users(id)` · 20260518100000
- `add constraint bookings_confirmation_channel_check check (confirmation_channel in ('auto', 'whatsapp', 'sms', 'email', 'none'))` · 20260630120000
- `add constraint bookings_price_override_positive check (price_override is null or price_override > 0)` · 20260710150000
- `add column if not exists visit_id uuid references public.booking_visits(id)` · 20260726144000
- `add column if not exists visit_membership_state text not null default … check (visit_membership_state in ('included','removed'))` · 20260726144000
- `add constraint bookings_reminder_confirmed_source_check check (reminder_confirmed_source in ('customer', 'staff'))` · 20260825100000
- `add constraint bookings_status_check check (status in ( 'booked', 'reconfirmed', 'arrived', 'ready for collection', 'completed', 'cancelled', 'no-show' ))` · 20260919120000
- `add column cancellation_cause text check (cancellation_cause in ('customer','salon','reschedule','system'))` · 20261001160000
- `add column staff_revision integer not null default … check (staff_revision >= 0)` · 20261128123000

### TABLE0037

**`public.calendar_feed_tokens`** · `supabase/migrations/20260414022635_calendar_feed_tokens.sql`

RLS · enabled · 20260414022635. Policies · [POLICY0025](functions/policies.md#policy0025) [POLICY0026](functions/policies.md#policy0026). Triggers · [TRIGGER0073](functions/triggers.md#trigger0073).

- Columns · `created_at`, `expires_at`, `feed_type`, `human_id`, `id`, `is_active`, `last_accessed`, `staff_user_id`, `token`.
- Declared references · `auth.users`, `public.humans`. Generated relationships · `humans`.
- Explicit access changes · revoke insert, update authenticated, anon (20260602090000).
- Example client references · `supabase/functions/_shared/calendar-auth.ts`. Test references · `src/security/supabaseSecurityReview.test.ts`, `supabase/functions/calendar-feed/content.test.ts`, `supabase/tests/273_gated_function_authorisation.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260414022635
- `human_id uuid references humans(id) on delete cascade` · 20260414022635
- `staff_user_id uuid references auth.users(id) on delete cascade` · 20260414022635
- `token text not null unique` · 20260414022635
- `feed_type text not null check (feed_type in ('customer', 'staff'))` · 20260414022635
- `constraint feed_token_owner_check check ( (human_id is not null and staff_user_id is null) or (human_id is null and staff_user_id is not null) )` · 20260414022635

### TABLE0038

**`public.customer_booking_rule_overrides`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · none indexed.

- Columns · `effective_from`, `effective_to`, `human_id`, `id`, `idempotency_key`, `mode`, `reason`, `recorded_at`, `recorded_by`.
- Declared references · `auth.users`, `public.humans`. Generated relationships · `humans`.
- Explicit access changes · revoke all public, anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `supabase/tests/150_visit_deposits_incidents_credits.test.sql`, `supabase/tests/160_staff_visit_policy_commands.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `human_id uuid not null references public.humans(id)` · 20260726144002
- `mode text not null check (mode in ('required','waived'))` · 20260726144002
- `reason text not null check (nullif(trim(reason),'') is not null)` · 20260726144002
- `recorded_by uuid references auth.users(id)` · 20260726144002
- `idempotency_key text not null unique` · 20260726144002
- `check (effective_to is null or effective_to > effective_from)` · 20260726144002

### TABLE0039

**`public.customer_credit_reservations`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · enabled · 20260726144002. Policies · none indexed. Triggers · [TRIGGER0074](functions/triggers.md#trigger0074) [TRIGGER0075](functions/triggers.md#trigger0075).

- Columns · `amount_pence`, `created_at`, `human_id`, `id`, `reserve_event_id`, `state`, `terminal_event_id`, `updated_at`, `visit_id`.
- Declared references · `public.booking_financial_ledger`, `public.booking_visits`, `public.humans`. Generated relationships · `booking_financial_ledger`, `booking_visit_bill_summary`, `booking_visits`, `humans`.
- Explicit access changes · revoke all anon, authenticated (20260726144002) → revoke all public, anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `supabase/tests/150_visit_deposits_incidents_credits.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144002
- `human_id uuid not null references public.humans(id)` · 20260726144002
- `visit_id uuid not null unique references public.booking_visits(id)` · 20260726144002
- `amount_pence integer not null check (amount_pence > 0)` · 20260726144002
- `state text not null check (state in ('reserved','released','applied'))` · 20260726144002
- `reserve_event_id uuid not null unique references public.booking_financial_ledger(id)` · 20260726144002
- `terminal_event_id uuid unique references public.booking_financial_ledger(id)` · 20260726144002
- `foreign key (visit_id, human_id) references public.booking_visits(id, human_id)` · 20260726144002
- `check ((state = 'reserved') = (terminal_event_id is null))` · 20260726144002

### TABLE0040

**`public.customer_phone_lookup_attempts`** · `supabase/migrations/20260511110000_customer_phone_lookup_rate_limit.sql`

RLS · enabled · 20260511110000. Policies · [POLICY0027](functions/policies.md#policy0027). Triggers · none indexed.

- Columns · `attempted_at`, `id`, `ip`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · no object-specific statement matched.
- Example client references · not determined. Test references · no direct test reference located.
- Constraint evidence in migration order after named drops · no inline constraint extracted

### TABLE0041

**`public.customer_trusted_contacts`** · `supabase/migrations/20261115120100_customer_trusted_contacts.sql`

RLS · enabled · 20261115120100. Policies · [POLICY0028](functions/policies.md#policy0028) [POLICY0029](functions/policies.md#policy0029) [POLICY0030](functions/policies.md#policy0030). Triggers · [TRIGGER0076](functions/triggers.md#trigger0076) [TRIGGER0077](functions/triggers.md#trigger0077).

- Columns · `created_at`, `id`, `name`, `owner_human_id`, `phone`, `relationship`, `surname`, `updated_at`.
- Declared references · `public.humans`. Generated relationships · `humans`.
- Explicit access changes · revoke all public (20261115120100) → revoke all anon (20261115120100) → revoke all authenticated (20261115120100) → grant select, delete authenticated (20261115120100).
- Example client references · `src/supabase/repositories/trustedContactsRepo.ts`. Test references · `src/security/customerPhotosTrustedContactsMigration.test.ts`, `src/supabase/repositories/trustedContactsRepo.test.ts`, `supabase/tests/264_customer_trusted_contacts.test.sql`, `supabase/tests/294_mcp_oauth_isolation.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261115120100
- `owner_human_id uuid not null references public.humans(id) on delete cascade` · 20261115120100
- `name text not null check (char_length(btrim(name)) between 1 and 80)` · 20261115120100
- `surname text check (surname is null or char_length(surname) <= 80)` · 20261115120100
- `phone text not null check (char_length(phone) between 10 and 30)` · 20261115120100
- `relationship text check (relationship is null or char_length(relationship) <= 40)` · 20261115120100

### TABLE0042

**`public.dashboard_summary_cache`** · `supabase/migrations/20260520230000_dashboard_summary_cache.sql`

RLS · enabled · 20260520230000. Policies · [POLICY0031](functions/policies.md#policy0031). Triggers · none indexed.

- Columns · `awaiting_count`, `computed_against`, `key`, `summary`, `updated_at`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public (20260520230000) → revoke all anon (20260520230000) → revoke all authenticated (20260520230000) → grant all service_role (20260520230000).
- Example client references · `supabase/functions/dashboard-summary/index.ts`. Test references · no direct test reference located.
- Constraint evidence in migration order after named drops
- `key text primary key` · 20260520230000

### TABLE0043

**`public.data_access_log`** · `supabase/migrations/20260413140454_security_hardening.sql`

RLS · enabled · 20260413140454. Policies · [POLICY0032](functions/policies.md#policy0032) [POLICY0033](functions/policies.md#policy0033) [POLICY0034](functions/policies.md#policy0034). Triggers · none indexed.

- Columns · `action`, `created_at`, `detail`, `id`, `record_id`, `staff_user_id`, `table_name`.
- Declared references · `auth.users`. Generated relationships · none matched.
- Explicit access changes · no object-specific statement matched.
- Example client references · not determined. Test references · no direct test reference located.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260413140454
- `staff_user_id uuid not null references auth.users(id) on delete cascade` · 20260413140454
- `action text not null check (action in ('select', 'insert', 'update', 'delete', 'export'))` · 20260413140454

### TABLE0044

**`public.day_settings`** · `supabase/migrations/20260330095121_initial_schema.sql`

RLS · enabled · 20260603160000. Policies · [POLICY0035](functions/policies.md#policy0035) [POLICY0036](functions/policies.md#policy0036) [POLICY0037](functions/policies.md#policy0037) [POLICY0038](functions/policies.md#policy0038) [POLICY0039](functions/policies.md#policy0039). Triggers · [TRIGGER0078](functions/triggers.md#trigger0078) [TRIGGER0079](functions/triggers.md#trigger0079) [TRIGGER0080](functions/triggers.md#trigger0080).

- Columns · `closures`, `extra_slots`, `id`, `immediate_slots`, `is_open`, `overrides`, `setting_date`, `updated_at`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · no object-specific statement matched.
- Example client references · `ios/SmarterDog/SupabaseStaffDayClient.swift`, `ios/SmarterDog/SupabaseStaffDiaryClient.swift`, `src/hooks/useNextOpenDayBrief.ts`, `src/supabase/hooks/useDaySettings.ts`, `src/supabase/hooks/useInboxDiaryData.ts`. Test references · `e2e-bootprobe/boot-request-order.spec.ts`, `e2e-customer/new-booking.spec.ts`, `src/components/modals/booking-detail/resolveEditDay.test.ts`, `src/engine/capacityTrigger.test.ts`, `src/hooks/useNextOpenDayBrief.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260330095121
- `setting_date date not null unique` · 20260330095121
- `add constraint day_settings_closures_is_array check (jsonb_typeof(closures) = 'array')` · 20260919140000

### TABLE0045

**`public.deposit_payments`** · `supabase/migrations/20261212153400_square_deposit_payments.sql`

RLS · enabled · 20261212153400. Policies · [POLICY0040](functions/policies.md#policy0040) [POLICY0041](functions/policies.md#policy0041). Triggers · [TRIGGER0081](functions/triggers.md#trigger0081).

- Columns · `acted_by`, `amount_pence`, `booking_id`, `carried_from_booking_id`, `carry_txid`, `created_at`, `currency`, `deferred_at`, `deferred_outcome`, `disposition`, `disposition_at`, `disposition_reason`, `human_id`, `id`, `idempotency_key`, `last_error`, `original_booking_id`, `refund_idempotency_key`, `square_payment_id`, `square_refund_id`, `status`, `updated_at`.
- Declared references · `public.bookings`, `public.humans`. Generated relationships · `bookings`, `humans`.
- Explicit access changes · revoke all public, anon, authenticated (20261212153400) → grant select authenticated (20261212153400) → grant select, insert, update service_role (20261212153400).
- Example client references · not determined. Test references · `supabase/tests/266_square_deposit_payments.test.sql`, `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261212153400
- `booking_id uuid not null references public.bookings (id) on delete restrict` · 20261212153400
- `original_booking_id uuid not null references public.bookings (id) on delete restrict` · 20261212153400
- `carried_from_booking_id uuid references public.bookings (id) on delete restrict` · 20261212153400
- `human_id uuid references public.humans (id) on delete restrict` · 20261212153400
- `amount_pence integer not null check (amount_pence = 1000)` · 20261212153400
- `currency text not null default … check (currency = 'gbp')` · 20261212153400
- `status text not null check (status in ( 'pending', 'completed', 'failed', 'refund_due', 'refund_pending', 'refunded', 'forfeited', 'waived' ))` · 20261212153400
- `disposition text check (disposition is null or disposition in ( 'refund_due', 'refunded', 'forfeited', 'carry_pending', 'carried', 'waived' ))` · 20261212153400
- `deferred_outcome text check (deferred_outcome is null or deferred_outcome in ('refund_due', 'forfeited'))` · 20261212153400
- `constraint deposit_payments_idempotency_key_key unique (idempotency_key)` · 20261212153400

### TABLE0046

**`public.device_tokens`** · `supabase/migrations/20261122120000_ios_device_tokens.sql`

RLS · enabled · 20261122120000. Policies · [POLICY0042](functions/policies.md#policy0042) [POLICY0043](functions/policies.md#policy0043) [POLICY0044](functions/policies.md#policy0044) [POLICY0045](functions/policies.md#policy0045) [POLICY0046](functions/policies.md#policy0046). Triggers · [TRIGGER0082](functions/triggers.md#trigger0082) [TRIGGER0083](functions/triggers.md#trigger0083).

- Columns · `apns_token`, `bundle_id`, `created_at`, `environment`, `id`, `last_seen_at`, `notifications_enabled`, `role`, `updated_at`, `user_id`.
- Declared references · `auth.users`. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated (20261122120000) → grant select, insert, update, delete authenticated (20261122120000) → grant all service_role (20261122120000).
- Example client references · `supabase/functions/_shared/deviceTokens.ts`, `supabase/functions/apns-send/handler.ts`, `supabase/functions/notify-staff/handler.ts`, `supabase/functions/register-device-token/handler.ts`. Test references · `supabase/tests/266_device_tokens_rls.test.sql`, `supabase/tests/297_mcp_oauth_default_deny.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261122120000
- `user_id uuid not null references auth.users(id) on delete cascade` · 20261122120000
- `role text not null check (role in ('customer', 'staff'))` · 20261122120000
- `environment text not null check (environment in ('sandbox', 'production'))` · 20261122120000
- `constraint device_tokens_apns_token_hex check (apns_token ~ '^[0-9a-f]{64,200}$')` · 20261122120000
- `constraint device_tokens_bundle_id_shape check ( bundle_id ~ '^[a-za-z0-9][a-za-z0-9.-]*[a-za-z0-9]$' and bundle_id !~ '\.\.' and char_length(bundle_id) between 3 and 200 )` · 20261122120000

### TABLE0047

**`public.dogs`** · `supabase/migrations/20260330095121_initial_schema.sql`

RLS · enabled · 20260330095231. Policies · [POLICY0047](functions/policies.md#policy0047) [POLICY0048](functions/policies.md#policy0048) [POLICY0049](functions/policies.md#policy0049) [POLICY0050](functions/policies.md#policy0050) [POLICY0051](functions/policies.md#policy0051) [POLICY0052](functions/policies.md#policy0052). Triggers · [TRIGGER0084](functions/triggers.md#trigger0084) [TRIGGER0085](functions/triggers.md#trigger0085) [TRIGGER0086](functions/triggers.md#trigger0086).

- Columns · `age`, `alerts`, `archived_at`, `breed`, `colour`, `created_at`, `custom_price`, `dob`, `groom_notes`, `human_id`, `id`, `is_pregnant`, `last_groomed_date`, `microchip`, `name`, `neutered`, `photo_path`, `reported_size`, `sex`, `size`, `size_before_breed_change`, `updated_at`, `vet`.
- Declared references · `public.humans`. Generated relationships · `humans`.
- Explicit access changes · no object-specific statement matched.
- Example client references · `ios/SmarterDog/StaffDayModels.swift`, `ios/SmarterDog/SupabaseBookingClient.swift`, `ios/SmarterDog/SupabaseDogsClient.swift`, `ios/SmarterDog/SupabaseHomeClient.swift`, `ios/SmarterDog/SupabaseStaffDayClient.swift`. Test references · `e2e-customer/new-booking.spec.ts`, `e2e-customer/sign-in.spec.ts`, `e2e/accessibility.spec.ts`, `e2e/adaptive-layout.spec.ts`, `e2e/directories.spec.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260330095121
- `human_id uuid not null references humans(id) on delete cascade` · 20260330095121
- `add column if not exists size text check (size in ('small', 'medium', 'large'))` · 20260330095217
- `add column if not exists sex text check (sex in ('male', 'female'))` · 20260609140000
- `add constraint dogs_custom_price_positive check (custom_price is null or custom_price > 0)` · 20260710150000
- `add constraint dogs_reported_size_check check (reported_size is null or reported_size in ('small', 'medium', 'large'))` · 20260712115759
- `add column size_before_breed_change text constraint dogs_size_before_breed_change_check check (size_before_breed_change is null or size_before_breed_change in ('small', 'medium', 'large'))` · 20270102030000

### TABLE0048

**`public.emergency_closure_events`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

RLS · enabled · 20261215100000. Policies · [POLICY0053](functions/policies.md#policy0053) [POLICY0054](functions/policies.md#policy0054). Triggers · none indexed.

- Columns · `actor_id`, `actor_type`, `affected_visit_id`, `closure_id`, `event_type`, `id`, `occurred_at`, `payload`.
- Declared references · `public.emergency_closure_visits`, `public.emergency_closures`. Generated relationships · `emergency_closure_visits`, `emergency_closures`.
- Explicit access changes · revoke all public, anon, authenticated (20261215100000) → grant select authenticated, service_role (20261215100000).
- Example client references · not determined. Test references · `src/security/emergencyRebookingMigration.test.ts`, `supabase/tests/287_emergency_rebooking_lifecycle.test.sql`, `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`, `supabase/tests/290_emergency_rebooking_release_recloses_opened_days.test.sql`.
- Constraint evidence in migration order after named drops
- `id bigint generated always as identity primary key` · 20261215100000
- `closure_id uuid not null references public.emergency_closures(id) on delete restrict` · 20261215100000
- `affected_visit_id uuid references public.emergency_closure_visits(id) on delete restrict` · 20261215100000
- `event_type text not null check ( event_type in ( 'closure_activated', 'reservations_created', 'zero_visits_auto_released', 'notifications_approved', 'notification_queued', 'notification_sent', 'notification_delivered', 'notification_failed', 'notification_fallback_sms', 'notification_delivery_unknown', 'notification_reconciled', 'notification_retried', 'invitation_issued', 'invitation_revoked', 'invitation_viewed', 'customer_rebooked', 'customer_declined_dates', 'staff_manual_rebooked', 'staff_resolved_visit', 'staff_marked_manual_assistance', 'auto_release_completed', 'closure_cancelled' ) )` · 20261215100000
- `actor_type text not null check ( actor_type in ('staff', 'customer_invitation', 'system', 'provider_webhook') )` · 20261215100000

### TABLE0049

**`public.emergency_closure_reservations`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

RLS · enabled · 20261215100000. Policies · [POLICY0055](functions/policies.md#policy0055) [POLICY0056](functions/policies.md#policy0056). Triggers · [TRIGGER0087](functions/triggers.md#trigger0087).

- Columns · `closure_id`, `created_at`, `id`, `opened_by_closure`, `position`, `prior_day_is_open`, `release_reason`, `released_at`, `reserved_date`, `staffing_authorised`, `staffing_authorised_at`, `staffing_authorised_by`, `staffing_note`, `status`, `updated_at`, `was_normally_closed`.
- Declared references · `auth.users`, `public.emergency_closures`. Generated relationships · `emergency_closures`.
- Explicit access changes · revoke all public, anon, authenticated (20261215100000) → grant select authenticated, service_role (20261215100000).
- Example client references · not determined. Test references · `src/security/emergencyRebookingMigration.test.ts`, `supabase/tests/287_emergency_rebooking_lifecycle.test.sql`, `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`, `supabase/tests/290_emergency_rebooking_release_recloses_opened_days.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261215100000
- `closure_id uuid not null references public.emergency_closures(id) on delete restrict` · 20261215100000
- `position smallint not null check (position between 1 and 3)` · 20261215100000
- `status text not null default … check (status in ('active', 'released'))` · 20261215100000
- `staffing_authorised_by uuid references auth.users(id)` · 20261215100000
- `staffing_note text check (staffing_note is null or char_length(staffing_note) <= 500)` · 20261215100000
- `release_reason text check ( release_reason is null or release_reason in ('all_visits_resolved', 'zero_affected_visits', 'closure_cancelled') )` · 20261215100000
- `unique (closure_id, reserved_date)` · 20261215100000
- `unique (closure_id, position)` · 20261215100000
- `constraint emergency_closure_reservations_staffing_auth_check check ( not was_normally_closed or ( staffing_authorised and staffing_authorised_by is not null and staffing_authorised_at is not null ) )` · 20261215100000

### TABLE0050

**`public.emergency_closure_visits`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

RLS · enabled · 20261215100000. Policies · [POLICY0057](functions/policies.md#policy0057) [POLICY0058](functions/policies.md#policy0058). Triggers · [TRIGGER0088](functions/triggers.md#trigger0088).

- Columns · `closure_id`, `created_at`, `customer_responded_at`, `displacement_state`, `dog_ids`, `followup_todo_id`, `human_id`, `id`, `original_booking_ids`, `original_lines`, `original_visit_id`, `replacement_booking_ids`, `replacement_date`, `replacement_slots`, `replacement_visit_id`, `resolution_note`, `resolution_outcome`, `resolution_status`, `resolved_at`, `resolved_by`, `updated_at`.
- Declared references · `auth.users`, `public.booking_visits`, `public.emergency_closures`, `public.humans`, `public.salon_todos`. Generated relationships · `booking_visit_bill_summary`, `booking_visits`, `emergency_closures`, `humans`, `salon_todos`.
- Explicit access changes · revoke all public, anon, authenticated (20261215100000) → grant select authenticated, service_role (20261215100000).
- Example client references · not determined. Test references · `src/security/emergencyRebookingMigration.test.ts`, `supabase/tests/287_emergency_rebooking_lifecycle.test.sql`, `supabase/tests/288_emergency_rebooking_reservations.test.sql`, `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`, `supabase/tests/290_emergency_rebooking_release_recloses_opened_days.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261215100000
- `closure_id uuid not null references public.emergency_closures(id) on delete restrict` · 20261215100000
- `original_visit_id uuid not null references public.booking_visits(id) on delete restrict` · 20261215100000
- `human_id uuid not null references public.humans(id) on delete restrict` · 20261215100000
- `original_booking_ids uuid[] not null check (cardinality(original_booking_ids) between 1 and 4)` · 20261215100000
- `dog_ids uuid[] not null check (cardinality(dog_ids) between 1 and 4)` · 20261215100000
- `displacement_state text not null default … check ( displacement_state in ( 'displaced', 'rebooked_by_customer', 'rebooked_by_staff', 'declined_dates', 'manual_resolved' ) )` · 20261215100000
- `resolution_status text not null default … check ( resolution_status in ('unresolved', 'none_suitable', 'needs_manual_assistance', 'resolved') )` · 20261215100000
- `resolution_outcome text check ( resolution_outcome is null or resolution_outcome in ( 'customer_rebooked', 'staff_rebooked', 'cancelled_by_agreement', 'refunded_or_credited', 'other_staff_resolution' ) )` · 20261215100000
- `resolution_note text check (resolution_note is null or char_length(resolution_note) <= 1000)` · 20261215100000
- `replacement_visit_id uuid references public.booking_visits(id) on delete restrict` · 20261215100000
- `followup_todo_id uuid references public.salon_todos(id) on delete set null` · 20261215100000
- `resolved_by uuid references auth.users(id)` · 20261215100000
- `unique (closure_id, original_visit_id)` · 20261215100000
- `constraint emergency_closure_visits_resolved_consistency check ( (resolution_status = 'resolved') = (resolved_at is not null and resolution_outcome is not null) )` · 20261215100000

### TABLE0051

**`public.emergency_closures`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

RLS · enabled · 20261215100000. Policies · [POLICY0059](functions/policies.md#policy0059) [POLICY0060](functions/policies.md#policy0060). Triggers · [TRIGGER0089](functions/triggers.md#trigger0089).

- Columns · `activated_at`, `activated_by`, `allow_partial_manual_resolution`, `capacity_summary`, `closure_date`, `created_at`, `diary_fingerprint`, `expected_visit_count`, `flagged_review_count`, `flagged_review_snapshot`, `id`, `idempotency_key`, `internal_note`, `notifications_confirmed_at`, `notifications_confirmed_by`, `reason_code`, `resolution_trigger`, `resolved_at`, `resolved_by`, `status`, `updated_at`.
- Declared references · `auth.users`. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated (20261215100000) → grant select authenticated, service_role (20261215100000).
- Example client references · not determined. Test references · `src/security/emergencyRebookingMigration.test.ts`, `supabase/tests/287_emergency_rebooking_lifecycle.test.sql`, `supabase/tests/288_emergency_rebooking_reservations.test.sql`, `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`, `supabase/tests/290_emergency_rebooking_release_recloses_opened_days.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261215100000
- `reason_code text not null check (reason_code in ('staff_sickness', 'emergency_closure', 'other'))` · 20261215100000
- `internal_note text check (internal_note is null or char_length(internal_note) <= 1000)` · 20261215100000
- `status text not null default … check (status in ('active', 'resolved', 'cancelled'))` · 20261215100000
- `idempotency_key text not null unique` · 20261215100000
- `expected_visit_count integer not null default … check (expected_visit_count >= 0)` · 20261215100000
- `flagged_review_count integer not null default … check (flagged_review_count >= 0)` · 20261215100000
- `activated_by uuid not null references auth.users(id)` · 20261215100000
- `notifications_confirmed_by uuid references auth.users(id)` · 20261215100000
- `resolved_by uuid references auth.users(id)` · 20261215100000
- `resolution_trigger text check ( resolution_trigger is null or resolution_trigger in ( 'all_visits_resolved_customer', 'all_visits_resolved_staff', 'zero_affected_visits', 'staff_cancelled' ) )` · 20261215100000

### TABLE0052

**`public.groom_photos`** · `supabase/migrations/20260422012809_groom_photos.sql`

RLS · enabled · 20260422012809. Policies · [POLICY0061](functions/policies.md#policy0061) [POLICY0062](functions/policies.md#policy0062) [POLICY0063](functions/policies.md#policy0063) [POLICY0064](functions/policies.md#policy0064) [POLICY0065](functions/policies.md#policy0065). Triggers · [TRIGGER0090](functions/triggers.md#trigger0090).

- Columns · `booking_id`, `created_at`, `dog_id`, `id`, `notes`, `storage_path`, `taken_at`, `updated_at`.
- Declared references · `public.bookings`, `public.dogs`. Generated relationships · `bookings`, `dogs`.
- Explicit access changes · no object-specific statement matched.
- Example client references · `src/hooks/useGroomPhotos.ts`. Test references · no direct test reference located.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260422012809
- `dog_id uuid not null references dogs(id) on delete cascade` · 20260422012809
- `booking_id uuid references bookings(id) on delete set null` · 20260422012809

### TABLE0053

**`public.human_trusted_contacts`** · `supabase/migrations/20260330095121_initial_schema.sql`

RLS · enabled · 20260330095231. Policies · [POLICY0066](functions/policies.md#policy0066) [POLICY0067](functions/policies.md#policy0067) [POLICY0068](functions/policies.md#policy0068). Triggers · none indexed.

- Columns · `created_at`, `human_id`, `relationship`, `trusted_id`.
- Declared references · `public.humans`. Generated relationships · `humans`.
- Explicit access changes · no object-specific statement matched.
- Example client references · `ios/SmarterDog/SupabaseStaffDayClient.swift`, `src/supabase/hooks/humans/useTrustedContacts.ts`, `src/supabase/repositories/humansRepo.ts`, `src/supabase/seed.ts`. Test references · `src/components/modals/collection-notice/CollectionNoticeModal.component.test.jsx`, `src/security/customerPhotosTrustedContactsMigration.test.ts`, `src/security/legalRiskTranche1Migration.test.ts`, `src/supabase/hooks/humans/useHumanLookups.component.test.jsx`, `src/supabase/hooks/humans/useTrustedContacts.component.test.jsx`.
- Constraint evidence in migration order after named drops
- `human_id uuid not null references humans(id) on delete cascade` · 20260330095121
- `trusted_id uuid not null references humans(id) on delete cascade` · 20260330095121
- `primary key (human_id, trusted_id)` · 20260330095121
- `check (human_id <> trusted_id)` · 20260330095121

### TABLE0054

**`public.humans`** · `supabase/migrations/20260330095121_initial_schema.sql`

RLS · enabled · 20260330095231. Policies · [POLICY0069](functions/policies.md#policy0069) [POLICY0070](functions/policies.md#policy0070) [POLICY0071](functions/policies.md#policy0071) [POLICY0072](functions/policies.md#policy0072) [POLICY0073](functions/policies.md#policy0073) [POLICY0074](functions/policies.md#policy0074). Triggers · [TRIGGER0091](functions/triggers.md#trigger0091) [TRIGGER0092](functions/triggers.md#trigger0092) [TRIGGER0093](functions/triggers.md#trigger0093) [TRIGGER0094](functions/triggers.md#trigger0094) [TRIGGER0095](functions/triggers.md#trigger0095) [TRIGGER0096](functions/triggers.md#trigger0096) [TRIGGER0097](functions/triggers.md#trigger0097) [TRIGGER0098](functions/triggers.md#trigger0098) [TRIGGER0099](functions/triggers.md#trigger0099).

- Columns · `address`, `ai_whatsapp_allowed`, `approved_at`, `approved_by`, `archived_at`, `blocked_slots`, `claims_human_id`, `created_at`, `customer_user_id`, `deposit_required`, `deposit_required_reason`, `deposit_required_set_at`, `email`, `email_opted_out`, `email_opted_out_at`, `email_opted_out_reason`, `fb`, `heard_about_us`, `history_flag`, `id`, `insta`, `name`, `notes`, `phone`, `policies_accepted_at`, `policies_version`, `postcode`, `preferred_channel`, `preferred_slots`, `reminder_channels`, `reminder_hours`, `signup_submitted_at`, `sms`, `sms_opted_out`, `sms_opted_out_at`, `sms_opted_out_reason`, `source`, `surname`, `tiktok`, `updated_at`, `whatsapp`, `whatsapp_opted_out`, `whatsapp_opted_out_at`, `whatsapp_opted_out_reason`.
- Declared references · `auth.users`, `public.humans`. Generated relationships · `humans`.
- Explicit access changes · no object-specific statement matched.
- Example client references · `ios/SmarterDog/StaffDayModels.swift`, `ios/SmarterDog/SupabaseDogsClient.swift`, `ios/SmarterDog/SupabaseSessionClient.swift`, `ios/SmarterDog/SupabaseStaffDayClient.swift`, `ios/SmarterDog/SupabaseStaffDiaryClient.swift`. Test references · `e2e-customer/sign-in.spec.ts`, `e2e/accessibility.spec.ts`, `e2e/adaptive-layout.spec.ts`, `e2e/booking-modal-continuity.spec.ts`, `e2e/directories.spec.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260330095121
- `unique(name, surname)` · 20260330095121
- `add column if not exists customer_user_id uuid references auth.users(id) on delete set null` · 20260330095231
- `add constraint humans_surname_not_literal_null check (surname not in ('null', 'null', 'null'))` · 20260513150000
- `add constraint humans_preferred_channel_check check (preferred_channel is null or preferred_channel in ('whatsapp', 'sms', 'email'))` · 20260525130000
- `add constraint humans_phone_mobile_shape check ( phone is null or btrim(phone) = '' -- compare on the digits-only form. a national part beginning with 7 -- (after dropping a 44 or 0 prefix) means "this is a uk mobile" and -- must therefore be exactly the right length` · 20260617130000
- `add constraint humans_preferred_slots_hhmm check (public.slots_are_hhmm(preferred_slots))` · 20260714120000
- `add constraint humans_blocked_slots_hhmm check (public.slots_are_hhmm(blocked_slots))` · 20260714120000
- `add column if not exists claims_human_id uuid references public.humans(id) on delete set null` · 20260902150000
- `add constraint humans_stop_label_means_opted_out check (whatsapp_opted_out_reason is distinct from 'asked_on_whatsapp' or whatsapp_opted_out is true)` · 20261014120000

### TABLE0055

**`public.notification_dismissals`** · `supabase/migrations/20260624120000_notification_dismissals.sql`

RLS · enabled · 20260624120000. Policies · [POLICY0075](functions/policies.md#policy0075) [POLICY0076](functions/policies.md#policy0076). Triggers · none indexed.

- Columns · `booking_id`, `dismissed_at`, `dismissed_by`.
- Declared references · `public.bookings`. Generated relationships · `bookings`.
- Explicit access changes · no object-specific statement matched.
- Example client references · `src/supabase/hooks/useDeliveryFailures.ts`. Test references · `supabase/tests/273_gated_function_authorisation.test.sql`.
- Constraint evidence in migration order after named drops
- `booking_id uuid primary key references public.bookings(id) on delete cascade` · 20260624120000

### TABLE0056

**`public.notification_log`** · `supabase/migrations/20260403160647_notification_log.sql`

RLS · enabled · 20260403160647. Policies · [POLICY0077](functions/policies.md#policy0077) [POLICY0078](functions/policies.md#policy0078) [POLICY0079](functions/policies.md#policy0079). Triggers · [TRIGGER0100](functions/triggers.md#trigger0100) [TRIGGER0101](functions/triggers.md#trigger0101).

- Columns · `booking_id`, `cancellation_event_id`, `channel`, `created_at`, `dedupe_key`, `error_message`, `group_id`, `human_id`, `id`, `message_text`, `provider_message_id`, `sent_at`, `status`, `trigger_type`.
- Declared references · `public.bookings`, `public.humans`. Generated relationships · `bookings`, `humans`.
- Explicit access changes · no object-specific statement matched.
- Example client references · `ios/SmarterDog/SupabaseStaffDayClient.swift`, `src/hooks/useRetentionData.ts`, `src/supabase/hooks/useBookings.ts`, `src/supabase/hooks/useDeliveryFailures.ts`, `src/supabase/hooks/useTomorrowReminders.ts`. Test references · `ios/AuthCoreTests/StaffCheckoutTests.swift`, `ios/AuthCoreTests/StaffDayActionsTests.swift`, `ios/AuthCoreTests/StaffDayTests.swift`, `ios/AuthCoreTests/StaffDiaryTests.swift`, `ios/AuthCoreTests/StaffTerminalTests.swift`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260403160647
- `booking_id uuid references bookings(id) on delete set null` · 20260403160647
- `human_id uuid references humans(id) on delete set null` · 20260403160647
- `channel text not null check (channel in ('whatsapp', 'sms', 'email'))` · 20260403160647
- `trigger_type text not null check (trigger_type in ('confirmed', 'reminder', 'cancelled'))` · 20260403160647
- `status text not null default … check (status in ('sent', 'failed', 'pending'))` · 20260403160647
- `add constraint notification_log_trigger_type_check check (trigger_type in ( 'confirmed', 'reminder', 'cancelled', 'waitlist_joined', 'ready', 'welcome', 'reminder_sms_fallback', 'confirmed_sms_fallback', 'cancelled_sms_fallback', 'staff_message', 'staff_new_booking', 'staff_cancellation', 'staff_reschedule', 'staff_new_client', 'staff_waitlist', 'day_closure' ))` · 20261014100000
- `add constraint notification_log_channel_check check (channel in ('whatsapp', 'sms', 'email', 'webpush', 'apns'))` · 20261122120000

### TABLE0057

**`public.retention_marks`** · `supabase/migrations/20260702182000_retention_marks.sql`

RLS · enabled · 20260702182000. Policies · [POLICY0080](functions/policies.md#policy0080) [POLICY0081](functions/policies.md#policy0081). Triggers · [TRIGGER0102](functions/triggers.md#trigger0102).

- Columns · `created_at`, `created_by`, `dog_id`, `id`, `kind`, `reason`, `until`, `updated_at`.
- Declared references · `auth.users`, `public.dogs`. Generated relationships · `dogs`.
- Explicit access changes · grant select, insert, update, delete authenticated (20260702182000) → revoke all anon (20260702182000).
- Example client references · `src/hooks/useRetentionData.ts`. Test references · `supabase/tests/060_retention.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260702182000
- `dog_id uuid not null references public.dogs(id) on delete cascade` · 20260702182000
- `kind text not null check (kind in ('snoozed', 'excluded'))` · 20260702182000
- `created_by uuid references auth.users(id) on delete set null` · 20260702182000

### TABLE0058

**`public.salon_config`** · `supabase/migrations/20260330095121_initial_schema.sql`

RLS · enabled · 20260330095231. Policies · [POLICY0082](functions/policies.md#policy0082) [POLICY0083](functions/policies.md#policy0083) [POLICY0084](functions/policies.md#policy0084) [POLICY0085](functions/policies.md#policy0085) [POLICY0086](functions/policies.md#policy0086) [POLICY0087](functions/policies.md#policy0087). Triggers · [TRIGGER0103](functions/triggers.md#trigger0103).

- Columns · `daily_dog_cap`, `default_pickup_offset`, `enforce_server_capacity`, `id`, `pricing`, `settings`, `updated_at`, `whatsapp_provider`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · no object-specific statement matched.
- Example client references · `ios/SmarterDog/SupabaseHomeClient.swift`, `ios/SmarterDog/SupabaseStaffDayClient.swift`, `ios/SmarterDog/SupabaseStaffDiaryClient.swift`, `src/supabase/hooks/useSalonConfig.ts`, `src/supabase/queries/bootQueries.js`. Test references · `e2e-bootprobe/boot-request-order.spec.ts`, `src/engine/capacityTrigger.test.ts`, `src/security/legalRiskTranche1Migration.test.ts`, `src/supabase/bootPrefetch.test.js`, `src/supabase/hooks/useSalonConfig.component.test.jsx`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260330095121
- `add column if not exists whatsapp_provider text not null default … check (whatsapp_provider in ('twilio', 'meta'))` · 20260424001635
- `add constraint salon_config_settings_is_object check (jsonb_typeof(settings) = 'object')` · 20260604120000

### TABLE0059

**`public.salon_holidays`** · `supabase/migrations/20260905141035_scheduled_holiday_notices.sql`

RLS · enabled · 20260905141035. Policies · none indexed. Triggers · none indexed.

- Columns · `closed_from`, `enabled`, `id`, `notice_from`, `reopens_on`, `revision`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated (20260905141035).
- Example client references · not determined. Test references · `supabase/tests/220_holiday_notices.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key` · 20260905141035
- `constraint holiday_dates check (notice_from <= closed_from and closed_from < reopens_on and reopens_on - closed_from <= 90)` · 20260905141035
- `constraint holiday_revision check (revision > 0)` · 20260905141035

### TABLE0060

**`public.salon_todos`** · `supabase/migrations/20260422013402_create_salon_todos_table.sql`

RLS · enabled · 20260422013402. Policies · [POLICY0088](functions/policies.md#policy0088) [POLICY0089](functions/policies.md#policy0089) [POLICY0090](functions/policies.md#policy0090) [POLICY0091](functions/policies.md#policy0091) [POLICY0092](functions/policies.md#policy0092). Triggers · [TRIGGER0104](functions/triggers.md#trigger0104) [TRIGGER0105](functions/triggers.md#trigger0105) [TRIGGER0106](functions/triggers.md#trigger0106).

- Columns · `booking_change_request_id`, `booking_visit_id`, `closure_date`, `created_at`, `dog_id`, `done`, `human_id`, `id`, `kind`, `sort_order`, `text`, `updated_at`.
- Declared references · `public.booking_change_requests`, `public.booking_visits`, `public.dogs`, `public.humans`. Generated relationships · `booking_change_requests`, `booking_visit_bill_summary`, `booking_visits`, `dogs`, `humans`.
- Explicit access changes · no object-specific statement matched.
- Example client references · `src/supabase/hooks/useTodos.ts`, `supabase/functions/_shared/smsDelivery.ts`, `supabase/functions/_shared/staffFollowUp.ts`, `supabase/functions/_shared/testSupport/statefulDb.ts`. Test references · `src/lib/whatsapp/staffFollowUp.test.ts`, `supabase/functions/_shared/smsDelivery.test.ts`, `supabase/functions/apply-customer-confirm/expiry.test.ts`, `supabase/functions/notify-booking-cancelled/__tests__/delivery.test.ts`, `supabase/functions/twilio-status/__tests__/handler.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260422013402
- `add column if not exists human_id uuid references public.humans(id) on delete cascade` · 20260609140000
- `add column if not exists booking_change_request_id uuid references public.booking_change_requests(id) on delete set null` · 20260728133020
- `add column if not exists booking_visit_id uuid references public.booking_visits(id)` · 20260728214151
- `add constraint salon_todos_closure_link_check check ( ( kind = 'closure_rearrangement' and booking_visit_id is not null and closure_date is not null and booking_change_request_id is null ) or ( kind <> 'closure_rearrangement' and booking_visit_id is null and closure_date is null ) )` · 20260728214151
- `add column if not exists dog_id uuid references public.dogs(id) on delete cascade` · 20261008120000

### TABLE0061

**`public.signup_dog_photos`** · `supabase/migrations/20261206154954_cross_breed_signup.sql`

RLS · enabled · 20261206154954. Policies · [POLICY0093](functions/policies.md#policy0093) [POLICY0094](functions/policies.md#policy0094). Triggers · none indexed.

- Columns · `dog_id`, `photo`.
- Declared references · `public.dogs`. Generated relationships · `dogs`.
- Explicit access changes · revoke all public, anon, authenticated (20261206154954) → grant select authenticated (20261206154954).
- Example client references · not determined. Test references · `supabase/tests/275_cross_breed_signup.test.sql`.
- Constraint evidence in migration order after named drops
- `dog_id uuid primary key references public.dogs(id) on delete cascade` · 20261206154954

### TABLE0062

**`public.slack_alerts`** · `supabase/migrations/20260915120000_slack_alerts_ledger.sql`

RLS · enabled · 20260915120000. Policies · [POLICY0095](functions/policies.md#policy0095) [POLICY0096](functions/policies.md#policy0096). Triggers · none indexed.

- Columns · `alert_key`, `alert_type`, `booking_date`, `booking_id`, `conversation_id`, `created_at`, `dry_run`, `id`, `message`, `posted_at`, `severity`, `state`.
- Declared references · `public.bookings`, `public.whatsapp_conversations`. Generated relationships · `bookings`, `whatsapp_conversations`.
- Explicit access changes · no object-specific statement matched.
- Example client references · `supabase/functions/slack-alerts/index.ts`. Test references · `supabase/tests/223_slack_alerts.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260915120000
- `alert_type text not null check (alert_type in ( 'cancellation', 'moved_off', 'new_booking', 'moved_in', 'no_show', 'ready_overdue', 'unanswered', 'summary' ))` · 20260915120000
- `severity text not null check (severity in ('act', 'notice', 'good'))` · 20260915120000
- `booking_id uuid references public.bookings(id) on delete set null` · 20260915120000
- `conversation_id uuid references public.whatsapp_conversations(id) on delete set null` · 20260915120000
- `state text not null default … check (state in ('queued', 'posted', 'dropped'))` · 20260915120000
- `add constraint slack_alerts_alert_type_check check (alert_type in ( 'cancellation', 'moved_off', 'new_booking', 'moved_in', 'no_show', 'ready_overdue', 'unanswered', 'summary', 'ai_credit', 'pipeline_health' ))` · 20261020110000

### TABLE0063

**`public.square_terminal_checkouts`** · `supabase/migrations/20261218120000_square_terminal_checkouts.sql`

RLS · enabled · 20261218120000. Policies · [POLICY0097](functions/policies.md#policy0097) [POLICY0098](functions/policies.md#policy0098). Triggers · none indexed.

- Columns · `amount_pence`, `applied_at`, `booking_id`, `created_at`, `created_by`, `device_id`, `error`, `id`, `outcome`, `square_checkout_id`, `square_payment_id`, `staff_checked_at`, `staff_checked_by`, `status`, `taken_pence`, `updated_at`.
- Declared references · `public.bookings`. Generated relationships · `bookings`.
- Explicit access changes · revoke all public, anon, authenticated (20261218120000) → grant select authenticated (20261218120000) → grant select service_role (20261218120000).
- Example client references · `supabase/functions/square-terminal/handler.ts`. Test references · `supabase/tests/294_square_terminal_checkouts.test.sql`, `supabase/tests/295_square_terminal_settlement_guard.test.sql`, `supabase/tests/296_square_terminal_payment_hold.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261218120000
- `booking_id uuid not null references public.bookings(id) on delete cascade` · 20261218120000
- `square_checkout_id text unique` · 20261218120000
- `device_id text not null check (char_length(device_id) between 1 and 200)` · 20261218120000
- `amount_pence integer not null check (amount_pence between 1 and 99900)` · 20261218120000
- `status text not null default … check (status in ('pending', 'in_progress', 'cancel_requested', 'canceled', 'completed', 'failed'))` · 20261218120000
- `taken_pence integer check (taken_pence is null or taken_pence >= 0)` · 20261218120000
- `error text check (error is null or char_length(error) <= 500)` · 20261218120000
- `outcome text check (outcome is null or outcome in ('settled', 'already_paid', 'booking_gone'))` · 20261218120000

### TABLE0064

**`public.staff_alert_prefs`** · `supabase/migrations/20260625130000_staff_web_push.sql`

RLS · enabled · 20260625130000. Policies · [POLICY0099](functions/policies.md#policy0099) [POLICY0100](functions/policies.md#policy0100) [POLICY0101](functions/policies.md#policy0101) [POLICY0102](functions/policies.md#policy0102) [POLICY0103](functions/policies.md#policy0103). Triggers · none indexed.

- Columns · `cancellation`, `messages`, `new_booking`, `new_client`, `reschedule`, `updated_at`, `user_id`, `waitlist`.
- Declared references · `auth.users`. Generated relationships · none matched.
- Explicit access changes · no object-specific statement matched.
- Example client references · `src/supabase/repositories/staffPushRepo.ts`, `supabase/functions/notify-staff/handler.ts`. Test references · no direct test reference located.
- Constraint evidence in migration order after named drops
- `user_id uuid primary key references auth.users(id) on delete cascade` · 20260625130000

### TABLE0065

**`public.staff_collection_notice_claims`** · `supabase/migrations/20261128120000_staff_collection_notice_claims.sql`

RLS · enabled · 20261128120000. Policies · none indexed. Triggers · none indexed.

- Columns · `attempt_id`, `booking_date`, `channel`, `owner_id`, `provider_id`, `recipient_id`, `reconciliation_ref`, `recorded`, `state`, `updated_at`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated (20261128120000) → grant select, insert, update service_role (20261128120000).
- Example client references · not determined. Test references · `supabase/tests/268_staff_collection_notice_claims.test.sql`.
- Constraint evidence in migration order after named drops
- `attempt_id uuid not null unique default …` · 20261128120000
- `state text not null check (state in ('pending', 'accepted', 'not_sent', 'unknown'))` · 20261128120000
- `channel text not null check (channel in ('whatsapp', 'sms'))` · 20261128120000
- `primary key (owner_id, booking_date, recipient_id)` · 20261128120000
- `check (state <> 'accepted' or nullif(provider_id, '') is not null)` · 20261128120000
- `check (not recorded or state = 'accepted')` · 20261128120000

### TABLE0066

**`public.staff_dog_care`** · `supabase/migrations/20261216220000_staff_dog_care.sql`

RLS · enabled · 20261216220000. Policies · [POLICY0104](functions/policies.md#policy0104) [POLICY0105](functions/policies.md#policy0105) [POLICY0106](functions/policies.md#policy0106) [POLICY0107](functions/policies.md#policy0107). Triggers · none indexed.

- Columns · `body`, `booking_id`, `created_at`, `created_by`, `dog_id`, `id`, `kind`, `source_message_id`.
- Declared references · `public.bookings`, `public.dogs`. Generated relationships · `bookings`, `dogs`.
- Explicit access changes · revoke all public, anon, authenticated (20261216220000) → grant select, delete authenticated (20261216220000) → grant insert (dog_id, booking_id, source_message_id, kind, body) authenticated (20261216220000).
- Example client references · `src/supabase/repositories/staffDogCareRepo.ts`. Test references · `supabase/tests/293_staff_dog_care.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261216220000
- `dog_id uuid not null references public.dogs(id) on delete cascade` · 20261216220000
- `booking_id uuid references public.bookings(id) on delete cascade` · 20261216220000
- `kind text not null check (kind in ('grooming', 'welfare'))` · 20261216220000
- `body text not null check (char_length(body) between 1 and 500 and body ~ '[^[:space:]]')` · 20261216220000
- `check (kind <> 'welfare' or booking_id is null)` · 20261216220000
- `unique (dog_id, source_message_id, kind)` · 20261216220000

### TABLE0067

**`public.staff_profiles`** · `supabase/migrations/20260330095135_auth_staff_profiles.sql`

RLS · enabled · 20260330095135. Policies · [POLICY0108](functions/policies.md#policy0108) [POLICY0109](functions/policies.md#policy0109) [POLICY0110](functions/policies.md#policy0110) [POLICY0111](functions/policies.md#policy0111) [POLICY0112](functions/policies.md#policy0112). Triggers · [TRIGGER0107](functions/triggers.md#trigger0107).

- Columns · `created_at`, `display_name`, `id`, `phone`, `role`, `updated_at`, `user_id`.
- Declared references · `auth.users`. Generated relationships · none matched.
- Explicit access changes · revoke insert anon, authenticated (20260330095135) → revoke insert anon, authenticated (20260407212201) → revoke insert anon, authenticated (20260506220411).
- Example client references · `ios/SmarterDog/SupabaseSessionClient.swift`, `src/supabase/hooks/useAuth.ts`, `src/supabase/hooks/useBookingPaymentHistory.ts`, `src/supabase/hooks/useStaffName.ts`, `src/supabase/repositories/accountRepo.ts`. Test references · `e2e-bootprobe/boot-request-order.spec.ts`, `src/security/iosProjectIsolation.test.ts`, `src/security/supabaseSecurityReview.test.ts`, `src/supabase/hooks/useAuth.component.test.jsx`, `src/supabase/hooks/useBookingPaymentHistory.component.test.tsx`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260330095135
- `user_id uuid not null unique references auth.users(id) on delete cascade` · 20260330095135
- `role text not null default … check (role in ('owner', 'staff'))` · 20260330095135

### TABLE0068

**`public.staff_push_subscriptions`** · `supabase/migrations/20260625130000_staff_web_push.sql`

RLS · enabled · 20260625130000. Policies · [POLICY0113](functions/policies.md#policy0113) [POLICY0114](functions/policies.md#policy0114) [POLICY0115](functions/policies.md#policy0115) [POLICY0116](functions/policies.md#policy0116) [POLICY0117](functions/policies.md#policy0117). Triggers · none indexed.

- Columns · `auth`, `created_at`, `endpoint`, `failure_count`, `id`, `last_used_at`, `p256dh`, `user_agent`, `user_id`.
- Declared references · `auth.users`. Generated relationships · none matched.
- Explicit access changes · no object-specific statement matched.
- Example client references · `src/supabase/repositories/staffPushRepo.ts`, `supabase/functions/notify-staff/handler.ts`. Test references · no direct test reference located.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260625130000
- `user_id uuid not null references auth.users(id) on delete cascade` · 20260625130000
- `endpoint text not null unique` · 20260625130000

### TABLE0069

**`public.waitlist_entries`** · `supabase/migrations/20260408013725_waitlist.sql`

RLS · enabled · 20260408013725. Policies · [POLICY0118](functions/policies.md#policy0118) [POLICY0119](functions/policies.md#policy0119) [POLICY0120](functions/policies.md#policy0120) [POLICY0121](functions/policies.md#policy0121) [POLICY0122](functions/policies.md#policy0122). Triggers · [TRIGGER0108](functions/triggers.md#trigger0108) [TRIGGER0109](functions/triggers.md#trigger0109) [TRIGGER0110](functions/triggers.md#trigger0110) [TRIGGER0111](functions/triggers.md#trigger0111).

- Columns · `created_at`, `human_id`, `id`, `joined_capacity`, `offer_delivery`, `offered_slots`, `offered_until`, `preference`, `requested_services`, `target_date`.
- Declared references · `public.humans`. Generated relationships · `humans`.
- Explicit access changes · revoke update authenticated, anon, public (20261216100000) → grant select, insert, delete authenticated (20261216100000) → grant select, update service_role (20261216100000) → grant update(preference) authenticated (20261216100000).
- Example client references · `src/supabase/hooks/useCustomerWaitlist.ts`, `src/supabase/hooks/useWaitlist.ts`, `src/supabase/hooks/useWaitlistUpcoming.ts`, `src/supabase/repositories/bookingsRepo.ts`, `supabase/functions/waitlist-offers/index.ts`. Test references · `e2e-customer/new-booking.spec.ts`, `src/security/supabaseSecurityReview.test.ts`, `supabase/tests/224_outbound_trigger_guards.test.sql`, `supabase/tests/292_customer_waitlist.test.sql`, `supabase/tests/294_mcp_oauth_isolation.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260408013725
- `human_id uuid not null references humans(id) on delete cascade` · 20260408013725
- `add column preference text not null default … time' check (preference in ('any time','morning','afternoon'))` · 20261216100000
- `add column requested_services jsonb not null default … check (jsonb_typeof(requested_services) = 'object')` · 20261216100000
- `add column offer_delivery text check (offer_delivery in ('pending','accepted','rejected','unknown','not_configured'))` · 20261216100000

### TABLE0070

**`public.whatsapp_ai_action_audit`** · `supabase/migrations/20260521120000_whatsapp_ai_action_audit.sql`

RLS · enabled · 20260521120000. Policies · [POLICY0123](functions/policies.md#policy0123) [POLICY0124](functions/policies.md#policy0124). Triggers · none indexed.

- Columns · `action_kind`, `conversation_id`, `created_at`, `draft_id`, `id`, `outcome`, `payload`, `reason`.
- Declared references · `public.whatsapp_conversations`, `public.whatsapp_drafts`. Generated relationships · `whatsapp_conversations`, `whatsapp_drafts`.
- Explicit access changes · no object-specific statement matched.
- Example client references · `supabase/functions/whatsapp-agent/handler.ts`. Test references · `supabase/functions/whatsapp-agent/__tests__/reviewDrafts.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260521120000
- `conversation_id uuid not null references whatsapp_conversations(id) on delete cascade` · 20260521120000
- `draft_id uuid not null references whatsapp_drafts(id) on delete cascade` · 20260521120000
- `action_kind text not null check (action_kind in ('create','reschedule','cancel'))` · 20260521120000
- `outcome text not null check (outcome in ( 'staged', 'rejected_capacity', 'rejected_rate_limit', 'rejected_ownership', 'rejected_invalid' ))` · 20260521120000

### TABLE0071

**`public.whatsapp_booking_actions`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

RLS · enabled · 20260424001635. Policies · [POLICY0125](functions/policies.md#policy0125) [POLICY0126](functions/policies.md#policy0126) [POLICY0127](functions/policies.md#policy0127). Triggers · [TRIGGER0112](functions/triggers.md#trigger0112).

- Columns · `action`, `applied_at`, `applied_booking_id`, `conversation_id`, `created_at`, `customer_confirm_expires_at`, `customer_confirm_message_id`, `decided_at`, `decided_by`, `draft_id`, `error_message`, `id`, `payload`, `rejection_reason`, `state`, `target_booking_id`, `updated_at`.
- Declared references · `auth.users`, `public.bookings`, `public.whatsapp_conversations`, `public.whatsapp_drafts`. Generated relationships · `bookings`, `whatsapp_conversations`, `whatsapp_drafts`.
- Explicit access changes · no object-specific statement matched.
- Example client references · `src/supabase/hooks/inbox/inboxFetchers.ts`, `src/supabase/hooks/inbox/inboxTypes.ts`, `src/supabase/hooks/inbox/useBookingActionDecisions.ts`, `src/supabase/hooks/useWhatsAppInbox.ts`, `supabase/functions/_shared/confirmButtons.ts`. Test references · `src/components/views/booking-workspace/bookingWorkspaceModel.test.js`, `src/lib/ai/confirmButtons.test.ts`, `src/security/supabaseSecurityReview.test.ts`, `supabase/functions/apply-customer-confirm/expiry.test.ts`, `supabase/functions/apply-customer-confirm/handler.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260424001635
- `conversation_id uuid not null references whatsapp_conversations(id) on delete cascade` · 20260424001635
- `draft_id uuid references whatsapp_drafts(id) on delete set null` · 20260424001635
- `action text not null check (action in ('create', 'reschedule', 'cancel'))` · 20260424001635
- `target_booking_id uuid references bookings(id) on delete set null` · 20260424001635
- `state text not null default … check (state in ('pending', 'approved', 'rejected', 'applied', 'failed', 'superseded'))` · 20260424001635
- `applied_booking_id uuid references bookings(id) on delete set null` · 20260424001635
- `decided_by uuid references auth.users(id)` · 20260424001635
- `add constraint whatsapp_booking_actions_state_check check (state in ( 'pending', 'approved', 'rejected', 'applied', 'failed', 'superseded', 'awaiting_customer_confirm', 'confirmed', 'auto_applied', 'rejected_by_customer' ))` · 20260512140000

### TABLE0072

**`public.whatsapp_conversations`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

RLS · enabled · 20260424001635. Policies · [POLICY0128](functions/policies.md#policy0128) [POLICY0129](functions/policies.md#policy0129) [POLICY0130](functions/policies.md#policy0130). Triggers · [TRIGGER0113](functions/triggers.md#trigger0113) [TRIGGER0114](functions/triggers.md#trigger0114) [TRIGGER0115](functions/triggers.md#trigger0115) [TRIGGER0116](functions/triggers.md#trigger0116) [TRIGGER0117](functions/triggers.md#trigger0117) [TRIGGER0118](functions/triggers.md#trigger0118) [TRIGGER0119](functions/triggers.md#trigger0119).

- Columns · `agent_state`, `agent_state_rev`, `auto_send_enabled`, `autonomous_booking_enabled`, `channel`, `closed_at`, `closed_by`, `closure_reason`, `closure_suggested_at`, `closure_suggested_reason`, `created_at`, `human_id`, `id`, `last_customer_text`, `last_inbound_at`, `last_message_at`, `last_message_direction`, `last_message_text`, `last_outbound_at`, `lead_payload`, `lead_status`, `locale`, `notes`, `phone_e164`, `snoozed_until`, `state`, `unread_count`, `updated_at`, `whatsapp_last_stop_at`, `whatsapp_opted_out_at`.
- Declared references · `auth.users`, `public.humans`. Generated relationships · `humans`.
- Explicit access changes · no object-specific statement matched.
- Example client references · `src/supabase/hooks/inbox/inboxFetchers.ts`, `src/supabase/hooks/inbox/inboxTypes.ts`, `src/supabase/hooks/inbox/useAIModeControls.ts`, `src/supabase/hooks/inbox/useConversationLifecycle.ts`, `src/supabase/hooks/inbox/useConversationNotes.ts`. Test references · `src/lib/ai/confirmButtons.test.ts`, `src/security/whatsappOptOutFollowupsMigration.test.ts`, `src/supabase/hooks/inbox/useConversationNotes.component.test.jsx`, `supabase/functions/_shared/collectionFallback.test.ts`, `supabase/functions/_shared/sendIdentity.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260424001635
- `phone_e164 text not null unique` · 20260424001635
- `human_id uuid references humans(id) on delete set null` · 20260424001635
- `state text not null default … check (state in ('ai_handling', 'human_takeover', 'snoozed', 'closed'))` · 20260424001635
- `add column if not exists lead_status text check (lead_status in ('collecting', 'awaiting_summary_confirm', 'records_created'))` · 20260512140000
- `add column if not exists closed_by uuid references auth.users(id) on delete set null` · 20260520200000
- `add constraint whatsapp_conversations_closure_reason_check check ( closure_reason is null or closure_reason in ('manual','booking_confirmed_quiet','stale_30d','customer_cancelled') )` · 20260520200000
- `add constraint whatsapp_conversations_closure_suggested_reason_check check ( closure_suggested_reason is null or closure_suggested_reason in ('booking_confirmed_quiet','stale_30d','customer_cancelled') )` · 20260520200000
- `add constraint whatsapp_conversations_channel_check check (channel in ('whatsapp', 'sms', 'email'))` · 20260525130000
- `add column agent_state_rev bigint not null default … check (agent_state_rev between 0 and 9007199254740991)` · 20261002140000

### TABLE0073

**`public.whatsapp_drafts`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

RLS · enabled · 20260424001635. Policies · [POLICY0131](functions/policies.md#policy0131) [POLICY0132](functions/policies.md#policy0132) [POLICY0133](functions/policies.md#policy0133). Triggers · [TRIGGER0120](functions/triggers.md#trigger0120) [TRIGGER0121](functions/triggers.md#trigger0121) [TRIGGER0122](functions/triggers.md#trigger0122).

- Columns · `auto_send_eligible`, `confidence`, `conversation_id`, `created_at`, `decided_at`, `decided_by`, `edited_text`, `handoff_required`, `id`, `intent`, `model`, `proposed_text`, `rejected_reason`, `requires_approval`, `risk_level`, `state`, `tokens_input`, `tokens_output`, `tool_calls`, `trigger_message_id`, `updated_at`.
- Declared references · `auth.users`, `public.whatsapp_conversations`, `public.whatsapp_messages`. Generated relationships · `whatsapp_conversations`, `whatsapp_messages`.
- Explicit access changes · no object-specific statement matched.
- Example client references · `src/supabase/appInbox.ts`, `src/supabase/hooks/inbox/inboxFetchers.ts`, `src/supabase/hooks/inbox/inboxTypes.ts`, `src/supabase/hooks/inbox/useDraftActions.ts`, `src/supabase/hooks/useWhatsAppInbox.ts`. Test references · `src/components/views/booking-workspace/bookingWorkspaceModel.test.js`, `src/components/views/inbox/conversation-list/ConversationListItem.component.test.jsx`, `src/components/views/inbox/workspace/inboxWorkspaceModel.test.js`, `src/security/whatsappStopAckGuardsMigration.test.ts`, `src/supabase/appInbox.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260424001635
- `conversation_id uuid not null references whatsapp_conversations(id) on delete cascade` · 20260424001635
- `trigger_message_id uuid references whatsapp_messages(id) on delete set null` · 20260424001635
- `intent text not null check (intent in ( 'faq', 'greeting', 'booking_query', 'booking_propose', 'booking_confirm', 'booking_change', 'booking_cancel', 'confirm_time', 'smalltalk', 'escalate', 'other' ))` · 20260424001635
- `confidence numeric(3,2) not null check (confidence between 0 and 1)` · 20260424001635
- `state text not null default … check (state in ('pending', 'approved', 'rejected', 'auto_sent', 'sent_after_edit', 'superseded'))` · 20260424001635
- `decided_by uuid references auth.users(id)` · 20260424001635
- `add column if not exists risk_level text not null default … check (risk_level in ('low', 'medium', 'high'))` · 20260505104132

### TABLE0074

**`public.whatsapp_events`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

RLS · enabled · 20260424001635. Policies · [POLICY0134](functions/policies.md#policy0134) [POLICY0135](functions/policies.md#policy0135). Triggers · [TRIGGER0123](functions/triggers.md#trigger0123).

- Columns · `error_message`, `event_type`, `id`, `meta_message_id`, `payload`, `phone_e164`, `processed_at`, `processing_status`, `received_at`, `signature`, `signature_valid`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · no object-specific statement matched.
- Example client references · `src/supabase/hooks/useAgentFailures.ts`, `supabase/functions/whatsapp-agent/handler.ts`, `supabase/functions/whatsapp-webhook/index.ts`. Test references · `supabase/functions/whatsapp-agent/__tests__/carriedHandoff.test.ts`, `supabase/functions/whatsapp-agent/__tests__/dispatch.test.ts`, `supabase/functions/whatsapp-agent/__tests__/humanNeeded.test.ts`, `supabase/functions/whatsapp-agent/__tests__/manageDeadEnds.test.ts`, `supabase/functions/whatsapp-agent/__tests__/optOut.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260424001635
- `processing_status text not null default … check (processing_status in ('pending', 'processed', 'failed', 'ignored'))` · 20260424001635

### TABLE0075

**`public.whatsapp_flow_sessions`** · `supabase/migrations/20260526130000_whatsapp_flow_sessions.sql`

RLS · enabled · 20260526130000. Policies · [POLICY0136](functions/policies.md#policy0136) [POLICY0137](functions/policies.md#policy0137). Triggers · none indexed.

- Columns · `booking_id`, `created_at`, `expires_at`, `flow_token`, `flow_type`, `human_id`, `phone_e164`, `screen`, `state`, `status`, `updated_at`.
- Declared references · `public.bookings`, `public.humans`. Generated relationships · `bookings`, `humans`.
- Explicit access changes · no object-specific statement matched.
- Example client references · `src/supabase/hooks/useWhatsAppFlowSessions.ts`, `supabase/functions/whatsapp-flow-endpoint/db.ts`, `supabase/functions/whatsapp-send/handler.ts`. Test references · `supabase/functions/whatsapp-flow-endpoint/db.test.ts`, `supabase/tests/140_whatsapp_atomic_reschedule.test.sql`, `supabase/tests/145_whatsapp_reschedule_notifications.test.sql`, `supabase/tests/270_reconfirmed_cancel_reschedule.test.sql`.
- Constraint evidence in migration order after named drops
- `flow_token text primary key` · 20260526130000
- `human_id uuid references humans(id) on delete set null` · 20260526130000
- `flow_type text not null default … check (flow_type in ('appointment_booking', 'new_client_intake', 'cancel_reschedule'))` · 20260526130000
- `status text not null default … check (status in ('active', 'completed', 'expired', 'failed'))` · 20260526130000
- `booking_id uuid references bookings(id) on delete set null` · 20260526130000

### TABLE0076

**`public.whatsapp_manage_sessions`** · `supabase/migrations/20260619130000_whatsapp_manage_booking.sql`

RLS · enabled · 20260619130000. Policies · [POLICY0138](functions/policies.md#policy0138). Triggers · none indexed.

- Columns · `action`, `candidate_visits`, `conversation_id`, `created_at`, `expires_at`, `human_id`, `id`, `selected_key`, `status`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all anon, authenticated (20260619130000).
- Example client references · `supabase/functions/whatsapp-agent/handler.ts`. Test references · `supabase/functions/whatsapp-agent/__tests__/manageDeadEnds.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260619130000
- `action text not null check (action in ('cancel', 'reschedule'))` · 20260619130000
- `status text not null default … check (status in ('pending_selection', 'consumed', 'superseded', 'expired'))` · 20260619130000

### TABLE0077

**`public.whatsapp_messages`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

RLS · enabled · 20260424001635. Policies · [POLICY0139](functions/policies.md#policy0139) [POLICY0140](functions/policies.md#policy0140). Triggers · [TRIGGER0124](functions/triggers.md#trigger0124) [TRIGGER0125](functions/triggers.md#trigger0125) [TRIGGER0126](functions/triggers.md#trigger0126) [TRIGGER0127](functions/triggers.md#trigger0127) [TRIGGER0128](functions/triggers.md#trigger0128) [TRIGGER0129](functions/triggers.md#trigger0129) [TRIGGER0130](functions/triggers.md#trigger0130).

- Columns · `channel`, `content`, `conversation_id`, `delivered_at`, `direction`, `error_message`, `event_id`, `id`, `in_reply_to_meta_id`, `media_mime`, `media_path`, `meta_message_id`, `raw`, `reaction_emoji`, `read_at`, `role`, `sent_at`, `status`.
- Declared references · `public.whatsapp_conversations`, `public.whatsapp_events`. Generated relationships · `whatsapp_conversations`, `whatsapp_events`.
- Explicit access changes · no object-specific statement matched.
- Example client references · `src/hooks/useOnTheWaySignals.ts`, `src/hooks/useReplyConfirmations.ts`, `src/supabase/hooks/inbox/inboxFetchers.ts`, `src/supabase/hooks/inbox/inboxTypes.ts`, `src/supabase/hooks/useAppInboxOverlay.ts`. Test references · `src/supabase/repositories/bookingConfirmationRepo.test.ts`, `src/supabase/repositories/inboxReads.test.ts`, `supabase/functions/_shared/collectionFallback.test.ts`, `supabase/functions/_shared/smsDelivery.test.ts`, `supabase/functions/reminder-sms-fallback/__tests__/cancelled.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260424001635
- `conversation_id uuid not null references whatsapp_conversations(id) on delete cascade` · 20260424001635
- `event_id uuid references whatsapp_events(id) on delete set null` · 20260424001635
- `direction text not null check (direction in ('inbound', 'outbound'))` · 20260424001635
- `role text not null check (role in ('user', 'assistant', 'system', 'tool'))` · 20260424001635
- `status text not null default … check (status in ('draft', 'queued', 'sent', 'delivered', 'read', 'failed'))` · 20260424001635
- `add constraint whatsapp_messages_channel_check check (channel in ('whatsapp', 'sms', 'email'))` · 20260525130000

### TABLE0078

**`public.whatsapp_opt_out_reenables`** · `supabase/migrations/20261014120000_whatsapp_number_opt_out.sql`

RLS · enabled · 20261014120000. Policies · [POLICY0141](functions/policies.md#policy0141) [POLICY0142](functions/policies.md#policy0142). Triggers · none indexed.

- Columns · `conversation_ids`, `human_ids`, `id`, `permission_note`, `phone_key`, `reenabled_at`, `reenabled_by`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public (20261014120000) → revoke all anon (20261014120000) → revoke all authenticated (20261014120000) → grant select authenticated (20261014120000).
- Example client references · `src/supabase/repositories/whatsappOptOutRepo.ts`. Test references · `src/components/modals/HumanCardModal.component.test.jsx`, `src/components/modals/whatsapp-reenable/ReenableWhatsAppDialog.component.test.jsx`, `src/engine/whatsappReenableContract.test.ts`, `src/security/whatsappReenableIsolation.test.ts`, `src/supabase/repositories/whatsappOptOutRepo.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261014120000

### TABLE0079

**`public.whatsapp_reschedule_receipts`** · `supabase/migrations/20260723090000_whatsapp_atomic_reschedule.sql`

RLS · enabled · 20260723090000. Policies · none indexed. Triggers · [TRIGGER0131](functions/triggers.md#trigger0131).

- Columns · `cancelled_booking_ids`, `created_at`, `flow_token`, `new_booking_ids`, `request_hash`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20260723090000).
- Example client references · not determined. Test references · `supabase/tests/140_whatsapp_atomic_reschedule.test.sql`.
- Constraint evidence in migration order after named drops
- `flow_token text primary key` · 20260723090000

### TABLE0080

**`public.whatsapp_stop_applications`** · `supabase/migrations/20261016120000_whatsapp_opt_out_followups.sql`

RLS · enabled · 20261016120000. Policies · none indexed. Triggers · none indexed.

- Columns · `applied_at`, `conversation_id`, `meta_message_id`.
- Declared references · `public.whatsapp_conversations`. Generated relationships · `whatsapp_conversations`.
- Explicit access changes · revoke all public (20261016120000) → revoke all anon (20261016120000) → revoke all authenticated (20261016120000).
- Example client references · not determined. Test references · `src/security/whatsappStopAckGuardsMigration.test.ts`, `supabase/tests/249_whatsapp_stop_applications.test.sql`.
- Constraint evidence in migration order after named drops
- `meta_message_id text primary key` · 20261016120000
- `conversation_id uuid not null references public.whatsapp_conversations(id) on delete cascade` · 20261016120000

### TABLE0081

**`public.whatsapp_templates`** · `supabase/migrations/20260424001635_whatsapp_schema.sql`

RLS · enabled · 20260424001635. Policies · [POLICY0143](functions/policies.md#policy0143) [POLICY0144](functions/policies.md#policy0144) [POLICY0145](functions/policies.md#policy0145). Triggers · [TRIGGER0132](functions/triggers.md#trigger0132).

- Columns · `category`, `components`, `created_at`, `id`, `language`, `meta_id`, `name`, `rejection_reason`, `status`, `updated_at`, `version`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · no object-specific statement matched.
- Example client references · `supabase/functions/broadcast-message/index.ts`, `supabase/functions/emergency-rebooking-notify/dispatch.ts`, `supabase/functions/whatsapp-admin/index.ts`, `supabase/functions/whatsapp-send/staffReschedule.ts`, `supabase/functions/whatsapp-webhook/index.ts`. Test references · `supabase/functions/whatsapp-send/staffReschedule.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260424001635
- `category text not null check (category in ('utility', 'marketing', 'authentication'))` · 20260424001635
- `status text not null default … check (status in ('pending', 'approved', 'rejected', 'paused', 'disabled'))` · 20260424001635
- `unique (name, language, version)` · 20260424001635

### TABLE0082

**`smarter_dog_private.booking_change_reviews`** · `supabase/migrations/20260726144004_customer_visit_commands.sql`

RLS · not determined. Policies · none indexed. Triggers · none indexed.

- Columns · `auto_confirm`, `consumed_at`, `created_at`, `customer_user_id`, `destination_deadline_at`, `destination_hash`, `destination_policy_code`, `expires_at`, `human_id`, `id`, `intent`, `requested_booking_date`, `runtime_state`, `settings_version`, `source_fingerprint`, `source_revision`, `source_visit_id`, `staff_review_reason`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public (20260726144004) → revoke all anon, authenticated, service_role (20260726144004).
- Example client references · not determined. Test references · `src/security/bookingPolicyCustomerReviewMigration.test.ts`, `supabase/tests/155_customer_visit_commands.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260726144004
- `intent text not null check (intent in ('cancel','reschedule'))` · 20260726144004
- `check (expires_at > created_at)` · 20260726144004
- `check (intent <> 'reschedule' or (destination_hash is not null and requested_booking_date is not null))` · 20260726144004

### TABLE0083

**`smarter_dog_private.booking_command_receipts`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

RLS · not determined. Policies · none indexed. Triggers · none indexed.

- Columns · `actor_scope`, `created_at`, `idempotency_key`, `request_hash`, `response`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public (20260726144002) → revoke all anon, authenticated, service_role (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`.
- Constraint evidence in migration order after named drops
- `primary key (actor_scope, idempotency_key)` · 20260726144002

### TABLE0084

**`smarter_dog_private.customer_cancellation_receipts`** · `supabase/migrations/20260712115759_legal_risk_tranche1.sql`

RLS · not determined. Policies · none indexed. Triggers · none indexed.

- Columns · `booking_group_id`, `cancel_reason`, `cancelled_at`, `cancelled_booking_ids`, `cancelled_count`, `created_at`, `customer_user_id`, `id`, `target_booking_id`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20260712115759).
- Example client references · not determined. Test references · `src/security/legalRiskTranche1Migration.test.ts`, `supabase/tests/115_customer_cancellation_concurrency.test.sql`, `supabase/tests/117_customer_reschedule.test.sql`, `supabase/tests/275_ios_customer_confirm_payment_reschedule.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260712115759
- `check (cancelled_count = cardinality(cancelled_booking_ids))` · 20260712115759
- `check (cancelled_count > 0)` · 20260712115759
- `check (target_booking_id = any(cancelled_booking_ids))` · 20260712115759

### TABLE0085

**`smarter_dog_private.customer_reschedule_receipts`** · `supabase/migrations/20260719182343_atomic_customer_reschedule.sql`

RLS · not determined. Policies · none indexed. Triggers · none indexed.

- Columns · `cancelled_at`, `created_at`, `customer_user_id`, `id`, `replacement_booking_date`, `replacement_booking_ids`, `request_bookings`, `request_fingerprint`, `reschedule_reason`, `target_booking_id`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20260719182343).
- Example client references · not determined. Test references · `src/security/atomicRescheduleMigration.test.ts`, `supabase/tests/117_customer_reschedule.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20260719182343
- `check (char_length(request_fingerprint) = 32)` · 20260719182343
- `check (jsonb_typeof(request_bookings) = 'array')` · 20260719182343
- `check (cardinality(replacement_booking_ids) between 1 and 4)` · 20260719182343
- `unique ( customer_user_id, target_booking_id, request_fingerprint, cancelled_at )` · 20260719182343

### TABLE0086

**`smarter_dog_private.emergency_rebooking_claims`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

RLS · enabled · 20261215100000. Policies · none indexed. Triggers · none indexed.

- Columns · `affected_visit_id`, `closure_id`, `created_at`, `dog_id`, `id`, `invitation_id`, `target_date`, `txid`.
- Declared references · `public.dogs`, `public.emergency_closure_visits`, `public.emergency_closures`, `smarter_dog_private.emergency_rebooking_invitations`. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20261215100000).
- Example client references · not determined. Test references · `src/security/emergencyRebookingMigration.test.ts`.
- Constraint evidence in migration order after named drops
- `id bigint generated always as identity primary key` · 20261215100000
- `closure_id uuid not null references public.emergency_closures(id) on delete cascade` · 20261215100000
- `affected_visit_id uuid not null references public.emergency_closure_visits(id) on delete cascade` · 20261215100000
- `invitation_id uuid not null references smarter_dog_private.emergency_rebooking_invitations(id) on delete cascade` · 20261215100000
- `dog_id uuid not null references public.dogs(id) on delete cascade` · 20261215100000

### TABLE0087

**`smarter_dog_private.emergency_rebooking_invitations`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

RLS · enabled · 20261215100000. Policies · none indexed. Triggers · none indexed.

- Columns · `affected_visit_id`, `closure_id`, `consumed_at`, `expires_at`, `human_id`, `id`, `issued_at`, `last_viewed_at`, `recipient_id`, `revoked_at`, `revoked_reason`, `status`, `token_hash`, `view_count`.
- Declared references · `public.emergency_closure_visits`, `public.emergency_closures`, `public.humans`. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20261215100000).
- Example client references · not determined. Test references · `src/security/emergencyRebookingMigration.test.ts`, `supabase/tests/288_emergency_rebooking_reservations.test.sql`, `supabase/tests/291_emergency_rebooking_invitation_delivery.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261215100000
- `closure_id uuid not null references public.emergency_closures(id) on delete restrict` · 20261215100000
- `affected_visit_id uuid not null references public.emergency_closure_visits(id) on delete restrict` · 20261215100000
- `human_id uuid not null references public.humans(id) on delete restrict` · 20261215100000
- `token_hash text not null unique` · 20261215100000
- `status text not null default … check (status in ('active', 'consumed', 'revoked', 'expired'))` · 20261215100000
- `view_count integer not null default … check (view_count >= 0)` · 20261215100000
- `add column if not exists recipient_id uuid references public.humans(id) on delete restrict` · 20261215120000

### TABLE0088

**`smarter_dog_private.emergency_rebooking_notification_attempts`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

RLS · enabled · 20261215100000. Policies · none indexed. Triggers · none indexed.

- Columns · `attempt_id`, `channel`, `failure_code`, `happened_at`, `id`, `invitation_id`, `notification_id`, `provider_message_id`, `state`.
- Declared references · `smarter_dog_private.emergency_rebooking_invitations`, `smarter_dog_private.emergency_rebooking_notifications`. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20261215100000).
- Example client references · not determined. Test references · `src/security/emergencyRebookingMigration.test.ts`.
- Constraint evidence in migration order after named drops
- `id bigint generated always as identity primary key` · 20261215100000
- `notification_id uuid not null references smarter_dog_private.emergency_rebooking_notifications(id) on delete restrict` · 20261215100000
- `channel text not null check (channel in ('whatsapp', 'sms'))` · 20261215100000
- `invitation_id uuid references smarter_dog_private.emergency_rebooking_invitations(id)` · 20261215100000

### TABLE0089

**`smarter_dog_private.emergency_rebooking_notifications`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

RLS · enabled · 20261215100000. Policies · none indexed. Triggers · [TRIGGER0133](functions/triggers.md#trigger0133).

- Columns · `active_channel`, `affected_visit_id`, `approved_at`, `approved_by`, `attempt_count`, `attempt_id`, `attempted_at`, `closure_id`, `created_at`, `delivered_at`, `failed_whatsapp_message_id`, `failure_code`, `id`, `idempotency_key`, `preferred_channel`, `provider_message_id`, `recipient_id`, `reconciled_at`, `reconciled_by`, `reconciliation_note`, `state`, `updated_at`, `whatsapp_failed_at`.
- Declared references · `auth.users`, `public.emergency_closure_visits`, `public.emergency_closures`, `public.humans`. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20261215100000).
- Example client references · not determined. Test references · `src/security/emergencyRebookingMigration.test.ts`, `supabase/tests/289_emergency_rebooking_auto_release_and_messaging.test.sql`, `supabase/tests/291_emergency_rebooking_invitation_delivery.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261215100000
- `closure_id uuid not null references public.emergency_closures(id) on delete restrict` · 20261215100000
- `affected_visit_id uuid not null references public.emergency_closure_visits(id) on delete restrict` · 20261215100000
- `recipient_id uuid not null references public.humans(id) on delete restrict` · 20261215100000
- `approved_by uuid references auth.users(id)` · 20261215100000
- `state text not null default … check ( state in ( 'awaiting_approval', 'pending', 'reserved', 'sending', 'sent', 'delivered', 'failed', 'delivery_unknown', 'suppressed', 'cancelled' ) )` · 20261215100000
- `preferred_channel text not null default … check ( preferred_channel in ('auto', 'whatsapp', 'sms', 'none') )` · 20261215100000
- `active_channel text check (active_channel is null or active_channel in ('whatsapp', 'sms'))` · 20261215100000
- `attempt_count integer not null default … check (attempt_count >= 0)` · 20261215100000
- `reconciled_by uuid references auth.users(id)` · 20261215100000
- `idempotency_key text not null unique` · 20261215100000
- `unique (affected_visit_id, recipient_id)` · 20261215100000

### TABLE0090

**`smarter_dog_private.emergency_rebooking_rate_limits`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

RLS · enabled · 20261215100000. Policies · none indexed. Triggers · none indexed.

- Columns · `attempted_at`, `bucket`, `id`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20261215100000).
- Example client references · not determined. Test references · `src/security/emergencyRebookingMigration.test.ts`.
- Constraint evidence in migration order after named drops
- `id bigint generated always as identity primary key` · 20261215100000

### TABLE0091

**`smarter_dog_private.emergency_rebooking_receipts`** · `supabase/migrations/20261215100000_emergency_rebooking_foundation.sql`

RLS · enabled · 20261215100000. Policies · none indexed. Triggers · none indexed.

- Columns · `affected_visit_id`, `closure_id`, `created_at`, `id`, `idempotency_key`, `receipt`, `replacement_booking_ids`, `replacement_visit_id`, `request_fingerprint`, `target_date`.
- Declared references · `public.emergency_closure_visits`, `public.emergency_closures`. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20261215100000).
- Example client references · not determined. Test references · `src/security/emergencyRebookingMigration.test.ts`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261215100000
- `closure_id uuid not null references public.emergency_closures(id) on delete restrict` · 20261215100000
- `affected_visit_id uuid not null references public.emergency_closure_visits(id) on delete restrict` · 20261215100000
- `unique (affected_visit_id, idempotency_key)` · 20261215100000

### TABLE0092

**`smarter_dog_private.late_cancellation_history`** · `supabase/migrations/20261001160000_late_cancellation_history.sql`

RLS · not determined. Policies · none indexed. Triggers · [TRIGGER0134](functions/triggers.md#trigger0134).

- Columns · `actor_id`, `actor_scope`, `appointment_key`, `appointment_start`, `booking_date`, `booking_ids`, `human_id`, `id`, `notice_deadline`, `reason`, `requested_at`, `waived_at`, `waived_by`, `waiver_reason`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public,anon,authenticated,service_role (20261001160000).
- Example client references · not determined. Test references · `supabase/tests/235_late_cancellation_history.test.sql`, `supabase/tests/247_whatsapp_merge_stop_provenance.test.sql`, `supabase/tests/267_same_day_cancellation_is_no_show.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261001160000
- `check ((waived_at is null and waived_by is null and waiver_reason is null) or (waived_at is not null and waived_by is not null and length(trim(waiver_reason)) between 1 and 500))` · 20261001160000
- `check (requested_at > notice_deadline)` · 20261001160000
- `unique (human_id, appointment_key, booking_date)` · 20261001160000

### TABLE0093

**`smarter_dog_private.late_cancellation_history_audit`** · `supabase/migrations/20261001160000_late_cancellation_history.sql`

RLS · not determined. Policies · none indexed. Triggers · none indexed.

- Columns · `action`, `actor_id`, `after_state`, `before_state`, `id`, `incident_id`, `occurred_at`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public,anon,authenticated,service_role (20261001160000).
- Example client references · not determined. Test references · `supabase/tests/235_late_cancellation_history.test.sql`.
- Constraint evidence in migration order after named drops
- `id bigint generated always as identity primary key` · 20261001160000

### TABLE0094

**`smarter_dog_private.mcp_customer_grants`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

RLS · enabled · 20261222180000. Policies · none indexed. Triggers · none indexed.

- Columns · `client_id`, `expires_at`, `granted_at`, `human_id`, `id`, `permission_level`, `revoked_at`, `user_id`.
- Declared references · `public.humans`. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20261222180000).
- Example client references · not determined. Test references · no direct test reference located.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261222180000
- `human_id uuid not null references public.humans(id) on delete cascade` · 20261222180000
- `permission_level text not null check (permission_level in ('read', 'write'))` · 20261222180000
- `constraint mcp_customer_grants_user_client_key unique (user_id, client_id)` · 20261222180000

### TABLE0095

**`smarter_dog_private.mcp_pending_confirmations`** · `supabase/migrations/20261222180000_mcp_oauth_isolation_and_confirmations.sql`

RLS · enabled · 20261222180000. Policies · none indexed. Triggers · none indexed.

- Columns · `action`, `client_id`, `consumed_at`, `created_at`, `expires_at`, `grant_id`, `human_id`, `id`, `idempotency_key`, `payload_hash`, `request_payload`, `result_receipt`, `summary`, `user_id`.
- Declared references · `public.humans`, `smarter_dog_private.mcp_customer_grants`. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20261222180000).
- Example client references · not determined. Test references · no direct test reference located.
- Constraint evidence in migration order after named drops
- `id uuid primary key default …` · 20261222180000
- `human_id uuid not null references public.humans(id) on delete cascade` · 20261222180000
- `grant_id uuid not null references smarter_dog_private.mcp_customer_grants(id) on delete cascade` · 20261222180000
- `action text not null check (action in ('create', 'reschedule', 'cancel'))` · 20261222180000
- `constraint mcp_pending_confirmations_user_client_idem_key unique (user_id, client_id, idempotency_key)` · 20261222180000

### TABLE0096

**`smarter_dog_private.policy_milestones`** · `supabase/migrations/20261124200000_same_day_cancellation_is_no_show.sql`

RLS · enabled · 20261124200000. Policies · none indexed. Triggers · none indexed.

- Columns · `effective_at`, `key`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated (20261124200000).
- Example client references · not determined. Test references · `supabase/tests/266_no_show_sets_deposit_required.test.sql`, `supabase/tests/267_same_day_cancellation_is_no_show.test.sql`, `supabase/tests/272_no_show_window_through_london_today.test.sql`, `supabase/tests/294_mcp_oauth_isolation.test.sql`.
- Constraint evidence in migration order after named drops
- `key text primary key` · 20261124200000

### TABLE0097

**`smarter_dog_private.staff_reschedule_attempt_events`** · `supabase/migrations/20261211102200_staff_reschedule_notification_transport.sql`

RLS · enabled · 20261211102200. Policies · none indexed. Triggers · none indexed.

- Columns · `attempt_id`, `channel`, `failure_code`, `happened_at`, `id`, `kind`, `operation_id`, `provider_message_id`, `recipient_id`, `state`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20261211102200).
- Example client references · not determined. Test references · `supabase/tests/282_staff_reschedule_notification_intents.test.sql`, `supabase/tests/283_staff_reschedule_undo_concurrency.test.sql`.
- Constraint evidence in migration order after named drops
- `id bigint generated always as identity primary key` · 20261211102200

### TABLE0098

**`smarter_dog_private.staff_reschedule_intents`** · `supabase/migrations/20261211095900_staff_reschedule_notification_intents.sql`

RLS · enabled · 20261211095900. Policies · none indexed. Triggers · [TRIGGER0135](functions/triggers.md#trigger0135).

- Columns · `appointment_lines`, `attempt_id`, `attempted_at`, `confirmation_channel`, `delivery_channel`, `failed_whatsapp_message_id`, `kind`, `operation_id`, `provider_message_id`, `recipient_id`, `state`, `whatsapp_unsent_at`.
- Declared references · `smarter_dog_private.staff_reschedule_operations`. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20261211095900).
- Example client references · not determined. Test references · `supabase/tests/175_customer_override_reschedule_approval.test.sql`, `supabase/tests/282_staff_reschedule_notification_intents.test.sql`, `supabase/tests/283_staff_reschedule_undo_concurrency.test.sql`.
- Constraint evidence in migration order after named drops
- `operation_id uuid not null references smarter_dog_private.staff_reschedule_operations (id)` · 20261211095900
- `kind text not null check (kind in ('move', 'correction'))` · 20261211095900
- `state text not null check (state in ( 'pending', 'reserved', 'sending', 'sent', 'unsent', 'delivery_unknown', 'cancelled', 'awaiting_reconciliation' ))` · 20261211095900
- `delivery_channel text check (delivery_channel in ('whatsapp', 'sms'))` · 20261211095900
- `primary key (operation_id, recipient_id, kind)` · 20261211095900

### TABLE0099

**`smarter_dog_private.staff_reschedule_operations`** · `supabase/migrations/20261211095900_staff_reschedule_notification_intents.sql`

RLS · enabled · 20261211095900. Policies · none indexed. Triggers · none indexed.

- Columns · `actor_id`, `booking_id`, `capacity_override`, `created_at`, `dog_id`, `expected_revision`, `group_lines`, `id`, `moved_date`, `moved_revision`, `moved_slot`, `original_date`, `original_slot`, `undone_revision`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20261211095900).
- Example client references · not determined. Test references · `supabase/tests/282_staff_reschedule_notification_intents.test.sql`, `supabase/tests/283_staff_reschedule_undo_concurrency.test.sql`.
- Constraint evidence in migration order after named drops
- `id uuid primary key` · 20261211095900

### TABLE0100

**`smarter_dog_private.staff_reschedule_reviews`** · `supabase/migrations/20261211111932_staff_reschedule_reconciliation.sql`

RLS · enabled · 20261211111932. Policies · none indexed. Triggers · none indexed.

- Columns · `actor_id`, `attempt_id`, `evidence_reference`, `kind`, `operation_id`, `outcome`, `reason`, `recipient_id`, `resulting_state`, `reviewed_at`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public, anon, authenticated, service_role (20261211111932).
- Example client references · not determined. Test references · `supabase/tests/282_staff_reschedule_notification_intents.test.sql`, `supabase/tests/283_staff_reschedule_undo_concurrency.test.sql`.
- Constraint evidence in migration order after named drops
- `attempt_id uuid primary key` · 20261211111932
- `kind text not null check (kind in ('move', 'correction'))` · 20261211111932
- `outcome text not null check (outcome in ('delivered', 'confirmed_unsent'))` · 20261211111932
- `resulting_state text not null check (resulting_state in ('sent', 'pending', 'cancelled'))` · 20261211111932

### VIEW0001

**`public.booking_visit_backfill_review`** · `supabase/migrations/20260726144000_booking_visit_foundation.sql`

View over `public.booking_visit_backfill_reconciliation_audit`, `public.booking_visits`, `public.bookings`. Security invoker option · explicit.

- Columns · `booking_date`, `booking_ids`, `details`, `human_id`, `kind`, `reason_code`, `review_key`, `row_set_hash`, `visit_ids`.
- Declared references · none matched. Generated relationships · none matched.
- Explicit access changes · revoke all public (20260726144000) → revoke all anon, authenticated (20260726144000).
- Example client references · not determined. Test references · `supabase/tests/140_booking_visit_foundation.test.sql`.
- Constraint evidence in migration order after named drops · no inline constraint extracted

### VIEW0002

**`public.booking_visit_bill_summary`** · `supabase/migrations/20260726144002_visit_deposits_incidents_credits.sql`

View over `public.booking_financial_ledger`, `public.booking_visit_deposits`, `public.booking_visit_service_payments`, `public.booking_visits`, `public.bookings`, `public.dogs`. Security invoker option · explicit.

- Columns · `amount_due_pence`, `bill_revision`, `booking_date`, `deposit_part_payment_pence`, `gross_service_total_pence`, `human_id`, `non_deposit_paid_pence`, `visit_id`.
- Declared references · none matched. Generated relationships · `humans`.
- Explicit access changes · revoke all public (20260726144002) → revoke all anon, authenticated (20260726144002).
- Example client references · not determined. Test references · `src/security/bookingPolicyLedgerMigration.test.ts`, `supabase/tests/150_visit_deposits_incidents_credits.test.sql`.
- Constraint evidence in migration order after named drops · no inline constraint extracted

### VIEW0003

**`public.booking_visit_policy_events`** · `supabase/migrations/20260726144006_visit_policy_events.sql`

View over `public.booking_events`. Security invoker option · explicit.

- Columns · `booking_date`, `cancel_reason`, `committed_at`, `deadline_at`, `event_type`, `id`, `occurred_at`, `outcome_key`, `policy_code`, `requested_at`, `slot`, `visit_id`, `was_late`.
- Declared references · none matched. Generated relationships · `booking_policy_versions`, `booking_visit_bill_summary`, `booking_visits`.
- Explicit access changes · revoke all public (20260726144006) → revoke all anon, authenticated (20260726144006).
- Example client references · not determined. Test references · `supabase/tests/165_visit_policy_events.test.sql`.
- Constraint evidence in migration order after named drops · no inline constraint extracted

### REALTIME0001

**`app_conversations`** · `supabase/migrations/20261122170000_app_messaging.sql`

Conditional or direct addition to supabase_realtime. Subscribers still need read access.

### REALTIME0002

**`app_messages`** · `supabase/migrations/20261122170000_app_messaging.sql`

Conditional or direct addition to supabase_realtime. Subscribers still need read access.

### REALTIME0003

**`booking_events`** · `supabase/migrations/20260601031624_realtime_publication_dashboard_tables.sql`

Conditional or direct addition to supabase_realtime. Subscribers still need read access.

### REALTIME0004

**`notification_dismissals`** · `supabase/migrations/20260624120000_notification_dismissals.sql`

Conditional or direct addition to supabase_realtime. Subscribers still need read access.

### REALTIME0005

**`notification_log`** · `supabase/migrations/20260601031624_realtime_publication_dashboard_tables.sql`

Conditional or direct addition to supabase_realtime. Subscribers still need read access.

### REALTIME0006

**`salon_todos`** · `supabase/migrations/20260422013402_create_salon_todos_table.sql`

Conditional or direct addition to supabase_realtime. Subscribers still need read access.

### REALTIME0007

**`waitlist_entries`** · `supabase/migrations/20260601031624_realtime_publication_dashboard_tables.sql`

Conditional or direct addition to supabase_realtime. Subscribers still need read access.

### REALTIME0008

**`whatsapp_booking_actions`** · `supabase/migrations/20260513000000_whatsapp_booking_actions_realtime.sql`

Conditional or direct addition to supabase_realtime. Subscribers still need read access.

### REALTIME0009

**`whatsapp_conversations`** · `supabase/migrations/20260427142614_whatsapp_realtime_publication.sql`

Conditional or direct addition to supabase_realtime. Subscribers still need read access.

### REALTIME0010

**`whatsapp_drafts`** · `supabase/migrations/20260427142614_whatsapp_realtime_publication.sql`

Conditional or direct addition to supabase_realtime. Subscribers still need read access.

### REALTIME0011

**`whatsapp_messages`** · `supabase/migrations/20260427142614_whatsapp_realtime_publication.sql`

Conditional or direct addition to supabase_realtime. Subscribers still need read access.

### BUCKET0001

**`dog-photos`** · `supabase/migrations/20261115120000_customer_dog_photos.sql`

Private bucket declaration. Check the storage.objects policies and signed access path.

### BUCKET0002

**`groom-photos`** · `supabase/migrations/20260422012809_groom_photos.sql`

Private bucket declaration. Check the storage.objects policies and signed access path.

### BUCKET0003

**`whatsapp-media`** · `supabase/migrations/20260711120000_whatsapp_inbound_media.sql`

Private bucket declaration. Check the storage.objects policies and signed access path.
