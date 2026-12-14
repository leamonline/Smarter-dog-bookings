#!/usr/bin/env python3
"""
Genuine multi-session PostgreSQL concurrency proof for Emergency Rebooking:
  1. Last-seat capacity race on a reserved replacement date: two displaced
     customers concurrently submit rebooking choices for the single remaining
     seat -> exactly one commits, one is rejected by capacity enforcement, zero
     overbooking occurs, and the loser's original booking & invitation stay intact.
  2. Concurrent final resolutions: the two remaining unresolved displaced
     visits resolve concurrently on distinct available slots -> both commit, the
     closure transitions atomically to 'resolved', reservations transition to
     'released', exactly one receipt reports closureAutoReleased=true, and
     emergency_closure_events records exactly one auto_release_completed event.
"""

from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
import time
from typing import List, Tuple

STAFF_ID = "28900000-0000-4000-8000-000000000001"
EXISTING_HUMAN_ID = "28900000-0000-4000-8000-000000000009"
HUMAN_IDS = [
    "28900000-0000-4000-8000-000000000011",
    "28900000-0000-4000-8000-000000000012",
    "28900000-0000-4000-8000-000000000013",
]
EXISTING_DOG_ID = "28900000-0000-4000-8000-000000000019"
DOG_IDS = [
    "28900000-0000-4000-8000-000000000021",
    "28900000-0000-4000-8000-000000000022",
    "28900000-0000-4000-8000-000000000023",
]
EXISTING_BOOKING_ID = "28900000-0000-4000-8000-000000000109"
BOOKING_IDS = [
    "28900000-0000-4000-8000-000000000101",
    "28900000-0000-4000-8000-000000000102",
    "28900000-0000-4000-8000-000000000103",
]
CLOSURE_DATE = "2099-05-04"  # Monday
REPLACEMENT_DATE = "2099-05-05"  # Tuesday
IDEMPOTENCY_KEY = "emergency-conc-28900000"

TOKENS = [
    hashlib.sha256(f"emg-conc-token-{idx}".encode("utf-8")).hexdigest()
    for idx in range(1, 4)
]

ALL_USER_IDS = [STAFF_ID]
ALL_HUMAN_IDS = [EXISTING_HUMAN_ID, *HUMAN_IDS]
ALL_DOG_IDS = [EXISTING_DOG_ID, *DOG_IDS]
ALL_FIXTURE_BOOKING_IDS = [EXISTING_BOOKING_ID, *BOOKING_IDS]

PSQL_BIN = os.environ.get("EMERGENCY_REBOOKING_PSQL_BIN", "psql")
ACTIVE_PROCS: List[subprocess.Popen[str]] = []


def check_local_env() -> None:
    if os.environ.get("CONCURRENCY_LOCAL_STACK_CONFIRMED") != "1":
        raise RuntimeError(
            "CONCURRENCY_LOCAL_STACK_CONFIRMED=1 is required for destructive local concurrency fixture setup."
        )
    if os.environ.get("PGHOST") != "127.0.0.1":
        raise RuntimeError(f"Expected PGHOST=127.0.0.1, got {os.environ.get('PGHOST')!r}")


def base_psql_cmd() -> List[str]:
    return [
        PSQL_BIN,
        f"--host={os.environ['PGHOST']}",
        f"--port={os.environ['PGPORT']}",
        f"--username={os.environ['PGUSER']}",
        f"--dbname={os.environ['PGDATABASE']}",
        "--no-psqlrc",
        "--set=ON_ERROR_STOP=1",
        "--quiet",
        "--tuples-only",
        "--no-align",
    ]


def run_sql(sql: str, app_name: str = "emg_ctrl") -> str:
    env = os.environ.copy()
    env["PGAPPNAME"] = app_name
    env["PGCONNECT_TIMEOUT"] = "5"
    env["PGOPTIONS"] = "-c statement_timeout=30000 -c lock_timeout=10000"
    res = subprocess.run(
        [*base_psql_cmd(), "--command", sql],
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    if res.returncode != 0:
        raise RuntimeError(f"psql failed ({app_name}): {res.stderr.strip() or res.stdout.strip()}")
    return res.stdout.strip()


def spawn_racer(app_name: str, sql: str) -> subprocess.Popen[str]:
    env = os.environ.copy()
    env["PGAPPNAME"] = app_name
    env["PGCONNECT_TIMEOUT"] = "5"
    env["PGOPTIONS"] = "-c statement_timeout=20000 -c lock_timeout=10000"
    proc = subprocess.Popen(
        [*base_psql_cmd(), "--command", sql],
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    ACTIVE_PROCS.append(proc)
    return proc


def terminate_stray_procs() -> None:
    for proc in ACTIVE_PROCS:
        if proc.poll() is None:
            proc.kill()
            proc.wait(timeout=5)
    ACTIVE_PROCS.clear()


def cleanup_fixtures() -> None:
    human_list = ",".join(f"'{h}'::uuid" for h in ALL_HUMAN_IDS)
    dog_list = ",".join(f"'{d}'::uuid" for d in ALL_DOG_IDS)
    user_list = ",".join(f"'{u}'::uuid" for u in ALL_USER_IDS)
    token_list = ",".join(f"'{t}'" for t in TOKENS)
    sql = f"""
    begin;
    set local session_replication_role = replica;
    delete from smarter_dog_private.emergency_rebooking_notification_attempts
     where notification_id in (
       select n.id from smarter_dog_private.emergency_rebooking_notifications n
        where n.closure_id in (select id from public.emergency_closures where idempotency_key = '{IDEMPOTENCY_KEY}')
     );
    delete from smarter_dog_private.emergency_rebooking_notifications
     where closure_id in (select id from public.emergency_closures where idempotency_key = '{IDEMPOTENCY_KEY}');
    delete from smarter_dog_private.emergency_rebooking_receipts
     where closure_id in (select id from public.emergency_closures where idempotency_key = '{IDEMPOTENCY_KEY}');
    delete from smarter_dog_private.emergency_rebooking_claims
     where closure_id in (select id from public.emergency_closures where idempotency_key = '{IDEMPOTENCY_KEY}');
    delete from smarter_dog_private.emergency_rebooking_invitations
     where token_hash in ({token_list})
        or closure_id in (select id from public.emergency_closures where idempotency_key = '{IDEMPOTENCY_KEY}');
    delete from public.emergency_closure_events
     where closure_id in (select id from public.emergency_closures where idempotency_key = '{IDEMPOTENCY_KEY}');
    delete from public.emergency_closure_visits
     where closure_id in (select id from public.emergency_closures where idempotency_key = '{IDEMPOTENCY_KEY}');
    delete from public.emergency_closure_reservations
     where closure_id in (select id from public.emergency_closures where idempotency_key = '{IDEMPOTENCY_KEY}');
    delete from public.emergency_closures where idempotency_key = '{IDEMPOTENCY_KEY}';
    delete from public.salon_todos where human_id in ({human_list}) or closure_date = '{CLOSURE_DATE}'::date;
    delete from public.bookings where dog_id in ({dog_list}) or booking_date in ('{CLOSURE_DATE}'::date, '{REPLACEMENT_DATE}'::date);
    delete from public.booking_visits where human_id in ({human_list});
    delete from public.day_settings where setting_date in ('{CLOSURE_DATE}'::date, '{REPLACEMENT_DATE}'::date);
    delete from public.dogs where id in ({dog_list});
    delete from public.humans where id in ({human_list});
    delete from public.staff_profiles where user_id in ({user_list});
    delete from auth.users where id in ({user_list});
    commit;
    """
    run_sql(sql, app_name="emg_cleanup")


def assert_clean_namespace() -> None:
    human_list = ",".join(f"'{h}'::uuid" for h in ALL_HUMAN_IDS)
    date_list = f"'{CLOSURE_DATE}'::date, '{REPLACEMENT_DATE}'::date"
    existing = run_sql(
        f"""
        select (
          (select count(*) from auth.users where id = '{STAFF_ID}'::uuid)
          + (select count(*) from public.humans where id in ({human_list}))
          + (select count(*) from public.bookings where booking_date in ({date_list}))
          + (select count(*) from public.day_settings where setting_date in ({date_list}))
          + (select count(*) from public.emergency_closures where idempotency_key = '{IDEMPOTENCY_KEY}')
        )::text;
        """,
        app_name="emg_preflight",
    )
    if existing != "0":
        raise RuntimeError(
            f"Refusing to overwrite non-empty synthetic concurrency namespace (found {existing} rows)."
        )


def seed_fixtures() -> str:
    staff_claims = json.dumps({"sub": STAFF_ID, "role": "authenticated"})
    run_sql(
        f"""
        begin;
        insert into auth.users (id) values ('{STAFF_ID}'::uuid);
        insert into public.staff_profiles (user_id, role, display_name)
        values ('{STAFF_ID}'::uuid, 'staff', 'Concurrency Staff');

        insert into public.humans (id, name, surname, phone, whatsapp, approved_at, policies_accepted_at) values
          ('{EXISTING_HUMAN_ID}'::uuid, 'Existing', 'Owner', '07700900509', true, now(), now()),
          ('{HUMAN_IDS[0]}'::uuid, 'RaceOne', 'Customer', '07700900501', true, now(), now()),
          ('{HUMAN_IDS[1]}'::uuid, 'RaceTwo', 'Customer', '07700900502', true, now(), now()),
          ('{HUMAN_IDS[2]}'::uuid, 'RaceThree', 'Customer', '07700900503', true, now(), now());

        insert into public.dogs (id, name, breed, size, human_id) values
          ('{EXISTING_DOG_ID}'::uuid, 'ExistingPup', 'Cockapoo', 'small', '{EXISTING_HUMAN_ID}'::uuid),
          ('{DOG_IDS[0]}'::uuid, 'Poppy', 'Cockapoo', 'small', '{HUMAN_IDS[0]}'::uuid),
          ('{DOG_IDS[1]}'::uuid, 'Milo', 'Cavapoo', 'small', '{HUMAN_IDS[1]}'::uuid),
          ('{DOG_IDS[2]}'::uuid, 'Barnaby', 'Terrier', 'small', '{HUMAN_IDS[2]}'::uuid);

        insert into public.day_settings (setting_date, is_open, overrides) values
          ('{CLOSURE_DATE}'::date, true, '{{}}'::jsonb),
          ('{REPLACEMENT_DATE}'::date, true, '{{}}'::jsonb);

        set local request.jwt.claims = '{staff_claims}';
        set local role authenticated;

        -- Existing booking on replacement date slot 08:30 (leaves 1 of 2 seats remaining).
        select count(*) from public.create_staff_booking_group(
          '[{{"id":"{EXISTING_BOOKING_ID}","dog_id":"{EXISTING_DOG_ID}","slot":"08:30","size":"small","service":"Full Groom","status":"Booked","confirmed":true}}]'::jsonb,
          '{REPLACEMENT_DATE}'::date
        );

        -- Three affected bookings on closure date.
        select count(*) from public.create_staff_booking_group(
          '[{{"id":"{BOOKING_IDS[0]}","dog_id":"{DOG_IDS[0]}","slot":"08:30","size":"small","service":"Full Groom","status":"Booked","confirmed":true}}]'::jsonb,
          '{CLOSURE_DATE}'::date
        );
        select count(*) from public.create_staff_booking_group(
          '[{{"id":"{BOOKING_IDS[1]}","dog_id":"{DOG_IDS[1]}","slot":"09:30","size":"small","service":"Full Groom","status":"Booked","confirmed":true}}]'::jsonb,
          '{CLOSURE_DATE}'::date
        );
        select count(*) from public.create_staff_booking_group(
          '[{{"id":"{BOOKING_IDS[2]}","dog_id":"{DOG_IDS[2]}","slot":"10:30","size":"small","service":"Full Groom","status":"Booked","confirmed":true}}]'::jsonb,
          '{CLOSURE_DATE}'::date
        );

        select public.activate_emergency_closure('{{
          "idempotencyKey": "{IDEMPOTENCY_KEY}",
          "closureDate": "{CLOSURE_DATE}",
          "reasonCode": "staff_sickness",
          "replacementDates": [{{"date": "{REPLACEMENT_DATE}"}}]
        }}'::jsonb);
        commit;
        """,
        app_name="emg_seed",
    )

    closure_id = run_sql(
        f"select id::text from public.emergency_closures where idempotency_key = '{IDEMPOTENCY_KEY}';",
        app_name="emg_seed_lookup",
    )

    # Issue one cryptographic invitation per displaced visit.
    for idx in range(3):
        run_sql(
            f"""
            begin;
            set local role service_role;
            select public.emergency_rebooking_issue_invitation(
              (select id from public.emergency_closure_visits
                where closure_id = '{closure_id}'::uuid
                  and human_id = '{HUMAN_IDS[idx]}'::uuid),
              '{TOKENS[idx]}',
              168,
              'system',
              null
            );
            commit;
            """,
            app_name=f"emg_issue_{idx}",
        )

    return closure_id


def run_barrier_race(
    lock_key: int,
    app_names: Tuple[str, str],
    sqls: Tuple[str, str],
) -> Tuple[Tuple[int, str, str], Tuple[int, str, str]]:
    """
    Use a persistent interactive psql controller holding pg_advisory_lock(lock_key)
    until both competing psql backends are genuinely blocked waiting on the lock,
    then release the lock so both backends run their RPCs at the same instant.
    """
    ctrl_env = os.environ.copy()
    ctrl_env["PGAPPNAME"] = "emg_barrier"
    ctrl_env["PGCONNECT_TIMEOUT"] = "5"
    ctrl_env["PGOPTIONS"] = "-c statement_timeout=30000 -c lock_timeout=10000"
    ctrl = subprocess.Popen(
        base_psql_cmd(),
        env=ctrl_env,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    ACTIVE_PROCS.append(ctrl)
    assert ctrl.stdin is not None and ctrl.stdout is not None

    try:
        ctrl.stdin.write(f"SELECT pg_advisory_lock({lock_key});\nSELECT 'BARRIER_READY';\n")
        ctrl.stdin.flush()
        deadline_ctrl = time.monotonic() + 5.0
        ready_line = ""
        while time.monotonic() < deadline_ctrl:
            line = ctrl.stdout.readline()
            if not line:
                break
            if "BARRIER_READY" in line:
                ready_line = line.strip()
                break
        if "BARRIER_READY" not in ready_line:
            err_msg = ctrl.stderr.read() if ctrl.stderr else ""
            raise RuntimeError(f"Barrier controller failed to acquire lock: {ready_line!r} stderr={err_msg!r}")

        p1 = spawn_racer(app_names[0], f"SELECT pg_advisory_lock_shared({lock_key}); SELECT pg_advisory_unlock_shared({lock_key});\n{sqls[0]}")
        p2 = spawn_racer(app_names[1], f"SELECT pg_advisory_lock_shared({lock_key}); SELECT pg_advisory_unlock_shared({lock_key});\n{sqls[1]}")

        deadline = time.monotonic() + 10.0
        while time.monotonic() < deadline:
            waiting = run_sql(
                f"""
                select count(*)::text
                  from pg_stat_activity
                 where datname = current_database()
                   and application_name in ('{app_names[0]}', '{app_names[1]}')
                   and wait_event_type = 'Lock'
                   and wait_event = 'advisory';
                """,
                app_name="emg_poll",
            )
            if waiting == "2":
                break
            time.sleep(0.05)
        else:
            raise RuntimeError("Timed out waiting for both PostgreSQL sessions to reach advisory barrier.")

        ctrl.stdin.write(f"SELECT pg_advisory_unlock({lock_key});\n\\q\n")
        ctrl.stdin.flush()
        ctrl.wait(timeout=10)

        out1, err1 = p1.communicate(timeout=20)
        out2, err2 = p2.communicate(timeout=20)
        return (p1.returncode, out1.strip(), err1.strip()), (p2.returncode, out2.strip(), err2.strip())
    finally:
        if ctrl.poll() is None:
            ctrl.kill()
            ctrl.wait(timeout=5)


def choice_sql(idx: int, slot: str, idem: str) -> str:
    payload = json.dumps(
        {
            "idempotencyKey": idem,
            "targetDate": REPLACEMENT_DATE,
            "allocations": [
                {
                    "bookingId": BOOKING_IDS[idx],
                    "dogId": DOG_IDS[idx],
                    "slot": slot,
                }
            ],
        }
    )
    return f"""
    begin;
    set local role service_role;
    select public.emergency_rebooking_submit_choice(
      '{TOKENS[idx]}',
      'rebook',
      '{payload}'::jsonb
    )::text;
    commit;
    """


def main() -> None:
    check_local_env()
    assert_clean_namespace()

    try:
        closure_id = seed_fixtures()

        # Race 1: Customer 1 and Customer 2 race for the single remaining seat in 08:30 on 2099-05-05.
        r1a, r1b = run_barrier_race(
            2890001,
            ("emg_race1_a", "emg_race1_b"),
            (
                choice_sql(0, "08:30", "race1-idem-1"),
                choice_sql(1, "08:30", "race1-idem-2"),
            ),
        )

        successes = [r for r in (r1a, r1b) if r[0] == 0]
        failures = [r for r in (r1a, r1b) if r[0] != 0]
        if len(successes) != 1 or len(failures) != 1:
            raise AssertionError(
                f"Expected 1 winner and 1 capacity rejection in Race 1, got r1a={r1a!r}, r1b={r1b!r}"
            )
        if "fully booked" not in failures[0][2].lower() and "slot_full" not in failures[0][2].lower():
            raise AssertionError(f"Unexpected Race 1 loser error: {failures[0][2]!r}")

        seat_count = run_sql(
            f"""
            select count(*)::text
              from public.bookings
             where booking_date = '{REPLACEMENT_DATE}'::date
               and slot = '08:30'
               and public.booking_occupies_seat(status);
            """,
            app_name="emg_verify1",
        )
        if seat_count != "2":
            raise AssertionError(f"Expected exactly 2 occupied seats in 08:30, got {seat_count!r}")

        loser_idx = 1 if r1a[0] == 0 else 0
        loser_state = run_sql(
            f"""
            select (
              select status from public.bookings where id = '{BOOKING_IDS[loser_idx]}'::uuid
            ) || ':' || (
              select status from smarter_dog_private.emergency_rebooking_invitations where token_hash = '{TOKENS[loser_idx]}'
            );
            """,
            app_name="emg_verify1_loser",
        )
        if loser_state != "Booked:active":
            raise AssertionError(f"Loser booking/invitation should remain Booked:active, got {loser_state!r}")

        # Closure must still be active with reservations active (2 unresolved visits remain).
        mid_status = run_sql(
            f"""
            select c.status || ':' || r.status
              from public.emergency_closures c
              join public.emergency_closure_reservations r on r.closure_id = c.id
             where c.id = '{closure_id}'::uuid;
            """,
            app_name="emg_verify_mid",
        )
        if mid_status != "active:active":
            raise AssertionError(f"Expected closure active:active mid-way, got {mid_status!r}")

        # Race 2: Loser of Race 1 + Customer 3 concurrently resolve the last 2 visits -> exactly 1 auto-release!
        r2a, r2b = run_barrier_race(
            2890002,
            ("emg_race2_a", "emg_race2_b"),
            (
                choice_sql(loser_idx, "09:30", "race2-idem-a"),
                choice_sql(2, "10:30", "race2-idem-b"),
            ),
        )
        if r2a[0] != 0 or r2b[0] != 0:
            raise AssertionError(f"Expected both Race 2 sessions to succeed, got r2a={r2a!r}, r2b={r2b!r}")

        json_a = json.loads(r2a[1].splitlines()[-1])
        json_b = json.loads(r2b[1].splitlines()[-1])
        released_flags = [bool(json_a.get("closureAutoReleased")), bool(json_b.get("closureAutoReleased"))]
        if sorted(released_flags) != [False, True]:
            raise AssertionError(
                f"Expected exactly one concurrent final resolution to report closureAutoReleased=true, got {released_flags!r}"
            )

        final_audit = run_sql(
            f"""
            select (
              select c.status || ':' || r.status
                from public.emergency_closures c
                join public.emergency_closure_reservations r on r.closure_id = c.id
               where c.id = '{closure_id}'::uuid
            ) || ':' || (
              select count(*) from public.emergency_closure_events
               where closure_id = '{closure_id}'::uuid
                 and event_type = 'auto_release_completed'
            )::text || ':' || (
              select count(*) from public.emergency_closure_visits
               where closure_id = '{closure_id}'::uuid
                 and resolution_status = 'resolved'
            )::text;
            """,
            app_name="emg_verify_final",
        )
        if final_audit != "resolved:released:1:3":
            raise AssertionError(f"Expected final state 'resolved:released:1:3', got {final_audit!r}")

        print(
            "Emergency rebooking concurrency verified: last-seat race prevented overbooking (2/2 seats) "
            "and concurrent final resolutions triggered exactly 1 idempotent auto_release_completed."
        )
    finally:
        terminate_stray_procs()
        cleanup_fixtures()


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"EMERGENCY_REBOOKING_CONCURRENCY_FAILED: {exc}", file=sys.stderr)
        sys.exit(1)
