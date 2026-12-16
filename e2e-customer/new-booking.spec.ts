import { readLocalStack } from "../scripts/customer-e2e/localStack.mjs";
import { expect, test, type Page } from "@playwright/test";
import { customer, execute, query, resetDatabase, signIn } from "./support/portal";

test.beforeEach(resetDatabase);

test("a customer books a new appointment and the database holds exactly that booking", async ({ page }) => {
  const sam = customer("sam");
  const biscuit = sam.dogs[0];
  await signIn(page, "sam");

  await page.getByRole("button", { name: "Book a groom" }).first().click();

  // Step 1: dogs.
  await expect(page.getByRole("heading", { name: "Select dogs" })).toBeVisible();
  await page.getByRole("button", { name: new RegExp(biscuit.name) }).click();
  await page.getByRole("button", { name: "Choose services" }).click();

  // Step 2: service.
  await expect(page.getByRole("heading", { name: "Choose services" })).toBeVisible();
  await page.getByRole("button", { name: /Full Groom/ }).click();
  await page.getByRole("button", { name: "Find a date" }).click();

  // Step 3: date. The salon's open days come from the database, so pick the
  // fourth day the calendar offers rather than a hard-coded date.
  await expect(page.getByRole("heading", { name: "Pick a date" })).toBeVisible();
  await page.getByRole("button", { name: "Next dates" }).click();
  const openDays = page.locator('button[data-state="open"]');
  await expect(openDays.nth(3)).toBeVisible();
  const closedDays = page.locator('button[aria-label$=", closed"]');
  await expect(closedDays.first()).toBeDisabled();
  await openDays.nth(3).click();
  await page.getByRole("button", { name: "Choose a time" }).click();

  // Step 4: time.
  await expect(page.getByRole("heading", { name: "Choose a time" })).toBeVisible();
  await page.getByRole("button", { name: "9:00am" }).click();
  await page.getByRole("button", { name: "Review booking" }).click();

  // Step 5: confirm.
  await expect(page.getByRole("heading", { name: "Confirm booking" })).toBeVisible();
  await expect(page.locator(".wizard-confirm-polaroid").filter({ hasText: /at 9:00am/ })).toBeVisible();
  await page.getByRole("button", { name: "Confirm booking" }).click();

  await expect(page.getByRole("heading", { name: "All booked in!" })).toBeVisible({ timeout: 30_000 });

  // The row that was written, not the click that was made.
  const rows = query(
    `select dog_id, slot, status, service, size, extract(isodow from booking_date)::int
       from public.bookings`,
  );
  expect(rows).toHaveLength(1);
  const [dogId, slot, status, service, size, isoDow] = rows[0];
  expect(dogId).toBe(biscuit.id);
  expect(slot).toBe("09:00");
  expect(status).toBe("Booked");
  expect(service).toBe("full-groom");
  expect(size).toBe("small");
  // Monday to Wednesday: the calendar gate's open days.
  expect([1, 2, 3]).toContain(Number(isoDow));
});

async function joinFullDay(page: Page) {
  const sam = customer("sam");
  execute(`insert into public.day_settings(setting_date,is_open,overrides)
    select (now() at time zone 'Europe/London')::date+1,true,
      jsonb_object_agg(to_char(t,'HH24:MI'),'{"0":"blocked","1":"blocked"}'::jsonb)
    from generate_series(timestamp '2030-01-01 08:00',timestamp '2030-01-01 15:00',interval '30 minutes') t`);
  await signIn(page);
  const click = (name: string | RegExp) => page.getByRole("button", {name}).first().click();
  await click("Book a groom");
  await expect(page.getByRole("heading", { name: "Select dogs" })).toBeVisible();
  const dog = page.getByRole("button", { name: new RegExp(sam.dogs[0].name) });
  await dog.click();
  await expect(dog).toHaveAttribute("aria-pressed", "true");
  await click("Choose services");
  await click(/Full Groom/);
  await click("Find a date");
  await click(/fully booked, join waitlist/i);
  await click("Morning");
  await click("Join the waitlist");
  await expect(page.getByRole("heading",{name:"You’re on the waitlist!"})).toBeVisible();
  const rows = () => query(`select human_id, preference, requested_services->>'${sam.dogs[0].id}' from public.waitlist_entries`);
  expect(rows()).toEqual([[sam.humanId,"Morning","full-groom"]]);
  return { click, rows, sam };
}

test("join a full day, change preference and leave without making a booking", async ({page}) => {
  test.setTimeout(60_000);
  const { click, rows, sam } = await joinFullDay(page);
  await click(/Find another date|Close/);
  await click(/Cancel booking and return/);
  await click("Manage waitlist");
  await click("Afternoon");
  await click("Save preference");
  await expect(page.getByText("Preference saved")).toBeVisible();
  expect(rows()).toEqual([[sam.humanId,"Afternoon","full-groom"]]);
  await click("Close");
  await click("Manage waitlist");
  await click("Leave waitlist");
  await expect(page.getByText("You’ve left the waitlist")).toBeVisible();
  expect(rows()).toEqual([]);
  expect(query("select id from public.bookings")).toEqual([]);
});

test("a held waitlist opening requires confirmation and clears after booking", async ({page}) => {
  test.setTimeout(60_000);
  const { click, sam } = await joinFullDay(page);
  const { apiUrl, anonKey } = readLocalStack();
  const check = async () => {
    const response = await page.request.post(apiUrl + "/functions/v1/waitlist-offers", {
      headers: { apikey: anonKey, Authorization: "Bearer local-waitlist-fixture" },
    });
    expect(await response.text()).toBe("Checked");
  };
  await check();
  expect(query("select offered_until is null from public.waitlist_entries")).toEqual([["t"]]);
  execute("update public.day_settings set overrides = '{}'::jsonb");
  await check();
  const delivery = () => query("select offer_delivery, offered_until from public.waitlist_entries");
  const offer = delivery();
  expect(offer).toEqual([["accepted", expect.any(String)]]);
  await check();
  expect(delivery()).toEqual(offer);
  await click(/Find another date|Close/);
  await click(/Cancel booking and return/);
  await click("Review as a new booking");
  await click("Review booking");
  expect(query("select id from public.bookings")).toEqual([]);
  await click("Confirm booking");
  await expect(page.getByRole("heading", {name:"All booked in!"})).toBeVisible({timeout:30000});
  expect(query("select dog_id,slot,service,status from public.bookings"))
    .toEqual([[sam.dogs[0].id,"08:30","full-groom","Booked"]]);
  expect(query("select id from public.waitlist_entries")).toEqual([]);
});
