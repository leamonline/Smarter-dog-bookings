# SMS safety net rehearsal

**Status:** Active
**Authority:** How to run the hourly SMS safety net against a real local database
**Last verified:** 1 January 2027

`reminder-sms-fallback` texts a customer only after a WhatsApp definitely
failed ([send outcomes](send-outcomes.md)). Its own tests use an in-memory
stand-in, which cannot show what the real triggers, indexes and PostgREST
queries do. This rehearsal runs the unchanged job against a disposable Supabase
stack built from every committed migration, and checks the rows that were
written as well as the texts that were asked for.

## What it will not do

- **Send a text.** `sms-send` is answered inside the rehearsal and never
  forwarded. Deno is given network access to `127.0.0.1` only.
- **Touch a hosted project.** It empties the database it is given, so it refuses
  any address that is not this machine (`scripts/customer-e2e/localTarget.mjs`).
- **Use customer data.** People and numbers are invented; the numbers are from
  Ofcom's drama range.

It does not cover `sms-send`, Twilio, the hosted function runtime or the cron
schedule. Passing here is not a staging result.

## Run it

You need Docker, the Supabase CLI, `psql`, Deno 2 and Node 24. On a 3.x CLI,
rename `[inbucket]` to `[local_smtp]` in the copied project first
([why](customer-journey-tests.md#what-you-need)).

```bash
node scripts/prepare-db-test-project.mjs /tmp/sms-rehearsal
supabase --workdir /tmp/sms-rehearsal start
CUSTOMER_E2E_STACK_DIR=/tmp/sms-rehearsal npm run rehearse:sms-fallback
supabase --workdir /tmp/sms-rehearsal stop --no-backup
```

It takes about 30 seconds once the stack is up. CI does not run it. Run it when
you change the job, `_shared/sendOutcome.ts`, `_shared/recipients.ts`, or a
trigger or index on `notification_log`, `whatsapp_messages` or `bookings`.
