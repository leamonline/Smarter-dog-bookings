import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const foundationSql = readFileSync(
  resolve('supabase/migrations/20261215100000_emergency_rebooking_foundation.sql'),
  'utf8',
);

const commandsSql = readFileSync(
  resolve(
    'supabase/migrations/20261215110000_emergency_rebooking_reservations_and_commands.sql',
  ),
  'utf8',
);

describe('emergency rebooking migrations security and invariants', () => {
  it('keeps invitation hashes, claims, receipts, notifications, and rate limits in smarter_dog_private with RLS and full revokes', () => {
    const privateTables = [
      'smarter_dog_private.emergency_rebooking_invitations',
      'smarter_dog_private.emergency_rebooking_claims',
      'smarter_dog_private.emergency_rebooking_receipts',
      'smarter_dog_private.emergency_rebooking_notifications',
      'smarter_dog_private.emergency_rebooking_notification_attempts',
      'smarter_dog_private.emergency_rebooking_rate_limits',
    ];

    for (const table of privateTables) {
      expect(foundationSql).toContain(`create table if not exists ${table}`);
      expect(foundationSql).toContain(`alter table ${table} enable row level security;`);
    }

    expect(foundationSql).toMatch(
      /revoke all on[\s\S]*smarter_dog_private\.emergency_rebooking_invitations[\s\S]*from public, anon, authenticated, service_role;/,
    );

    // Invitations store only cryptographic hashes — never plaintext tokens.
    expect(foundationSql).toContain('token_hash text not null unique');
    expect(foundationSql).not.toMatch(/\btoken text\b/);
  });

  it('restricts public operational tables to staff SELECT only via is_staff()', () => {
    const publicTables = [
      'public.emergency_closures',
      'public.emergency_closure_reservations',
      'public.emergency_closure_visits',
      'public.emergency_closure_events',
    ];

    for (const table of publicTables) {
      expect(foundationSql).toContain(`alter table ${table} enable row level security;`);
    }

    expect(foundationSql).toContain(
      'on public.emergency_closures for select to authenticated\n  using (public.is_staff());',
    );
    expect(foundationSql).toContain(
      'on public.emergency_closure_reservations for select to authenticated\n  using (public.is_staff());',
    );
    expect(foundationSql).toContain(
      'on public.emergency_closure_visits for select to authenticated\n  using (public.is_staff());',
    );
    expect(foundationSql).toContain(
      'on public.emergency_closure_events for select to authenticated\n  using (public.is_staff());',
    );

    expect(foundationSql).not.toMatch(/for (insert|update|delete) to authenticated/);
    expect(foundationSql).not.toMatch(/to anon/);
  });

  it('seeds emergency_rebooking_invite_v1 in pending state rather than pre-approved', () => {
    expect(foundationSql).toContain("'emergency_rebooking_invite_v1'");
    expect(foundationSql).toContain("'pending'");
  });

  it('release never opens a day, and only re-closes a day the closure itself opened', () => {
    const releaseStart = foundationSql.indexOf(
      'create or replace function smarter_dog_private.emergency_rebooking_maybe_auto_release',
    );
    const releaseEnd = foundationSql.indexOf(
      'revoke all on function smarter_dog_private.emergency_rebooking_maybe_auto_release',
    );
    expect(releaseStart).toBeGreaterThan(-1);
    expect(releaseEnd).toBeGreaterThan(releaseStart);
    const releaseBody = foundationSql.slice(releaseStart, releaseEnd);
    // Never opens: no write of `true`, and no insert that could create an open row.
    expect(releaseBody).not.toMatch(/is_open\s*=\s*true/i);
    expect(releaseBody).not.toMatch(/insert\s+into\s+public\.day_settings/i);
    // Exactly one day_settings write: back to the recorded prior value, only
    // while the day is still open as activation left it.
    const updates = releaseBody.match(/update\s+public\.day_settings[\s\S]*?;/gi) ?? [];
    expect(updates).toHaveLength(1);
    expect(updates[0]).toMatch(/set\s+is_open\s*=\s*v_res\.prior_day_is_open/i);
    expect(updates[0]).toMatch(/and\s+ds\.is_open\s+is\s+true/i);
    // ...and only for a reservation this closure opened that nobody is booked on.
    const guardIdx = releaseBody.search(/if\s+v_res\.opened_by_closure\s+and\s+not\s+exists/i);
    expect(guardIdx).toBeGreaterThan(-1);
    expect(guardIdx).toBeLessThan(releaseBody.search(/update\s+public\.day_settings/i));
  });

  it('enforces server-side private reservation triggers using calendar_closed + emergency_reserved hint', () => {
    expect(commandsSql).toContain('drop trigger if exists a_enforce_emergency_reservation on public.bookings;');
    expect(commandsSql).toContain('create trigger a_enforce_emergency_reservation');
    expect(commandsSql).toContain(
      'drop trigger if exists trg_guard_change_request_emergency_reserved on public.booking_change_requests;',
    );
    expect(commandsSql).toContain("detail = 'calendar_closed'");
    expect(commandsSql).toContain("hint = 'emergency_reserved'");
  });

  it('keeps customer invitation and delivery RPCs restricted to service_role only', () => {
    const serviceRoleRpcs = [
      'public.emergency_rebooking_rate_limit(text, integer, integer)',
      'public.emergency_rebooking_issue_invitation(uuid, text, integer, text, uuid)',
      'public.emergency_rebooking_resolve_invitation(text, boolean)',
      'public.emergency_rebooking_submit_choice(text, text, jsonb)',
      'public.emergency_rebooking_delivery(uuid, text, jsonb)',
    ];

    for (const rpc of serviceRoleRpcs) {
      expect(commandsSql).toContain(`revoke all on function ${rpc}\n  from public, anon, authenticated;`);
      expect(commandsSql).toContain(`grant execute on function ${rpc}\n  to service_role;`);
    }
  });

  it('filters active emergency reservations from all ordinary customer availability RPCs without loosening existing grants', () => {
    expect(commandsSql).toContain('create or replace function public.get_open_days(');
    expect(commandsSql).toContain('create or replace function public.get_immediate_slots(');
    expect(commandsSql).toContain('create or replace function public.get_small_medium_availability(');
    expect(commandsSql).toContain('create or replace function public.get_large_dog_day_availability(');

    expect(commandsSql).toContain(
      'revoke all on function public.get_small_medium_availability(date, date) from public, anon, authenticated;',
    );
    expect(commandsSql).toContain(
      'grant execute on function public.get_small_medium_availability(date, date) to service_role;',
    );
    expect(commandsSql).toContain(
      'revoke all on function public.get_large_dog_day_availability(date, date) from public, anon, authenticated;',
    );
    expect(commandsSql).toContain(
      'grant execute on function public.get_large_dog_day_availability(date, date) to service_role;',
    );
  });

  it('does not touch V1_ONLY_COMMANDS or previous_day_1500_v1 (#620 STOP compliance)', () => {
    expect(foundationSql).not.toContain('previous_day_1500_v1');
    expect(foundationSql).not.toContain('V1_ONLY_COMMANDS');
    expect(commandsSql).not.toContain('previous_day_1500_v1');
    expect(commandsSql).not.toContain('V1_ONLY_COMMANDS');
  });
});

const recipientsSql = readFileSync(
  resolve('supabase/migrations/20261215120000_emergency_rebooking_invitation_recipients.sql'),
  'utf8',
);

describe('emergency rebooking invitation recipients (Milestone 5)', () => {
  it('replaces the visit-wide invitation function and keeps it service_role only', () => {
    expect(recipientsSql).toContain(
      'drop function if exists public.emergency_rebooking_issue_invitation(uuid, text, integer, text, uuid);',
    );
    const rpc = 'public.emergency_rebooking_issue_invitation(uuid, text, integer, text, uuid, uuid)';
    expect(recipientsSql).toContain(`revoke all on function ${rpc}\n  from public, anon, authenticated;`);
    expect(recipientsSql).toContain(`grant execute on function ${rpc}\n  to service_role;`);
  });

  it('revokes only the same recipient\'s earlier link, and only notified people get one', () => {
    expect(recipientsSql).toMatch(
      /where affected_visit_id = p_affected_visit_id\s+and recipient_id = v_recipient_id\s+and status = 'active'/,
    );
    expect(recipientsSql).toContain("raise exception 'invitation_recipient_not_notified'");
    expect(recipientsSql).toContain('on smarter_dog_private.emergency_rebooking_invitations (affected_visit_id, recipient_id)');
  });

  it('only posts the recovery sweep while invitation work exists', () => {
    expect(recipientsSql).toContain("'emergency-rebooking-notification-recovery'");
    expect(recipientsSql).toMatch(/where exists \(\s*select 1 from smarter_dog_private\.emergency_rebooking_notifications/);
  });
});
