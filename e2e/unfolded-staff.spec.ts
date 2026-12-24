import { expect, test, type Page } from "@playwright/test";

const portrait = { width: 626, height: 890 };
const landscape = { width: 890, height: 626 };
test.use({ hasTouch: true, viewport: portrait });

// Model Safari's keyboard and pan without shrinking the layout viewport.
async function setVisibleArea(page: Page, height: number, offsetTop = 0) {
  await page.evaluate(({ height, offsetTop }) => {
    const viewport = window.visualViewport!;
    for (const [key, value] of Object.entries({ height, offsetTop })) {
      Object.defineProperty(viewport, key, { configurable: true, value });
    }
    viewport.dispatchEvent(new Event("resize"));
  }, { height, offsetTop });
}

test("an unfolded portrait reply gets the full pane without sacrificing landscape split", async ({ page }) => {
  await page.goto("/staff/inbox");
  const list = page.getByRole("region", { name: "Conversations", exact: true });
  const row = list.getByRole("button", { name: /Sarah Jones/ });
  const thread = page.getByRole("region", { name: "Message thread", exact: true });
  const field = page.getByRole("textbox", { name: "Write a reply" });
  const back = page.getByRole("button", { name: "Back to inbox" });
  const listWidth = (await list.boundingBox())!.width;
  const draft = "I can check what is available next week.";

  await row.click();
  await expect(list).toBeHidden();
  await expect(back).toBeVisible();
  expect((await thread.boundingBox())!.width).toBeCloseTo(listWidth, 0);
  await field.fill(draft);
  await field.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(15, 15));
  const original = await field.elementHandle();

  await page.setViewportSize(landscape);
  await expect(list).toBeInViewport({ ratio: 1 });
  await expect(thread).toBeInViewport({ ratio: 1 });
  await expect(back).toBeHidden();

  await page.setViewportSize(portrait);
  await expect(list).toBeHidden();
  await expect(back).toBeVisible();
  await expect(field).toHaveValue(draft);
  await expect(field).toBeFocused();
  expect(await field.evaluate((el: HTMLTextAreaElement) => el.selectionStart)).toBe(15);
  expect(await original!.evaluate(node => node.isConnected)).toBe(true);

  await back.click();
  await expect(list).toBeVisible();
  await expect(thread).toBeHidden();
  await row.click();
  await expect(field).toHaveValue(draft);
});

test("a long reply stays above the keyboard through rotation and review", async ({ page }) => {
  await page.goto("/staff/inbox");
  const list = page.getByRole("region", { name: "Conversations", exact: true });
  await list.getByRole("button", { name: /Sarah Jones/ }).click();
  await expect(list).toBeHidden();
  const field = page.getByRole("textbox", { name: "Write a reply" });
  const send = page.getByRole("button", { name: "Send", exact: true });
  const draft = "Wednesday at nine works well. ".repeat(19);
  await field.fill(draft);
  await field.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(38, 38));
  for (const [size, height] of [[portrait, 430], [landscape, 258],
    [{ width: 939, height: 1335 }, 680], [{ width: 1335, height: 939 }, 370]] as const) {
    await page.setViewportSize(size);
    await setVisibleArea(page, height, 12);
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeHidden();
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(draft);
    expect(await field.evaluate((el: HTMLTextAreaElement) => el.selectionStart)).toBe(38);
    for (const control of [field, send]) {
      await expect.poll(async () => {
        const box = await control.boundingBox();
        return box && box.y >= 12 && box.height >= 44 && Math.abs(height + 12 - box.y - box.height) <= 10;
      }).toBe(true);
    }
    await expect.poll(() => page.getByRole("log").evaluate(el => el.clientHeight)).toBeGreaterThan(40);
  }
  await page.getByRole("button", { name: /Review AI draft/ }).click();
  await setVisibleArea(page, 939);
  await expect(list).toBeVisible();
  await expect(page.getByRole("group", { name: "AI draft actions" })).toBeVisible();
  await expect(field).toHaveValue(draft);
  await page.getByRole("button", { name: "Edit first" }).click();
  const editor = page.getByRole("textbox", { name: "Edit the suggested reply" });
  await editor.fill("Edited AI text");
  await setVisibleArea(page, 320);
  await expect(page.getByRole("button", { name: "Cancel edit" })).toBeInViewport();
  await expect(editor).toBeFocused();
  await editor.blur();
  await setVisibleArea(page, 939);
  await page.getByRole("button", { name: "Cancel edit" }).click();
  await page.setViewportSize(portrait);
  await setVisibleArea(page, portrait.height);
  await expect(list).toBeHidden();
  await expect(page.getByRole("button", { name: "Back to inbox" })).toBeVisible();
  await expect(field).toHaveValue(draft);
});

test("diary tools return to the same day and the two seats fit", async ({ page }) => {
  await page.goto("/staff/today?date=2026-07-13");
  const nav = page.getByRole("navigation", { name: "Primary" });
  await nav.getByRole("link", { name: "Bookings" }).click();
  await expect(page.getByLabel("Booking schedule")).toBeVisible();
  await page.goto("/staff?date=2026-07-13");
  for (const size of [portrait, landscape]) {
    await page.setViewportSize(size);
    const first = page.locator(".diary-seats").first();
    await expect(first).toBeVisible();
    await expect.poll(() => first.evaluate(el => {
      const seats = el.lastElementChild!.children;
      const a = seats[0].getBoundingClientRect();
      const b = seats[1].getBoundingClientRect();
      return a.right <= b.left && a.top === b.top && b.right <= innerWidth;
    })).toBe(true);
    for (const name of ["Month", "Revenue"]) {
      await page.getByRole("button", { name, exact: true }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toBeHidden();
      await expect(page.getByTestId("page-header")).toContainText("13 Jul");
    }
  }
});

test("Today keeps the selected visit beside a usable queue and through rotation", async ({ page }) => {
  await page.setViewportSize(landscape);
  await page.goto("/staff/today?date=2026-07-13");
  const queue = page.locator("[data-day-stack]");
  const details = queue.locator('[data-lifted="true"] [data-stack-details]');
  await expect(details).toBeVisible();
  const bella = queue.getByRole("button", { name: /08:30.*Bella/ });
  await bella.click();
  await expect(details).toHaveAccessibleName(/Bella/);
  await expect(queue.locator("[inert] [data-stack-head]")).toHaveCount(0);
  expect((await details.boundingBox())!.x).toBeGreaterThanOrEqual((await bella.boundingBox())!.width);
  await page.setViewportSize(portrait);
  await expect(queue.getByRole("button", { name: "Close Bella" })).toBeVisible();
  await page.setViewportSize(landscape);
  await expect(details).toHaveAccessibleName(/Bella/);
  await queue.getByRole("button", { name: /08:30.*Max/ }).click();
  await expect(details).toHaveAccessibleName(/Max/);
  await expect(details.getByText("Bites / Nips")).toBeVisible();
});

test("the open booking uses the full height beside the queue, with its payment in view", async ({ page }) => {
  await page.setViewportSize(landscape);
  await page.goto("/staff/today?date=2026-07-13");
  const queue = page.locator("[data-day-stack]");
  const details = queue.locator('[data-lifted="true"] [data-stack-details]');
  await expect(details).toBeVisible();
  await queue.getByRole("button", { name: /^Mark ready Bella/ }).click();
  await page.getByRole("button", { name: "Not now" }).click();
  await queue.getByRole("button", { name: /^Check out Bella/ }).click();
  await expect(details).toHaveAccessibleName(/Bella/);
  await expect(details.getByRole("button", { name: /^Cash £/ })).toBeInViewport({ ratio: 1 });
  await expect(details.getByText("£10 paid")).toHaveCount(1);
  // Level with the day's figures, and clear of them and of the Undo message.
  const pane = (await details.boundingBox())!;
  const figures = (await page.getByRole("group", { name: "Needs attention" }).boundingBox())!;
  const message = (await page.getByText(/ready to go home/).boundingBox())!;
  expect(Math.abs(pane.y - figures.y)).toBeLessThanOrEqual(2);
  expect(pane.x).toBeGreaterThanOrEqual(figures.x + figures.width);
  expect(message.x + message.width).toBeLessThan(pane.x);
});

test("a private alert stays with Luna and leaves the unsent reply alone", async ({ page }) => {
  await page.setViewportSize(landscape);
  await page.goto("/inbox");
  await page.getByRole("button", { name: /Sarah Jones/ }).click();
  const reply = page.getByRole("textbox", { name: "Write a reply" });
  await reply.fill("Checking the diary now");
  await page.getByRole("button", { name: "Review welfare alert" }).click();
  const editor = page.getByLabel("Edit private note");
  await editor.fill("Avoid oatmeal shampoo");
  await page.setViewportSize(portrait);
  await expect(editor).toHaveValue("Avoid oatmeal shampoo");
  await page.getByRole("button", { name: "Approve & save" }).click();
  await expect(page.getByText(/Welfare alert saved for Luna/)).toBeVisible();
  await page.setViewportSize(landscape);
  await page.getByRole("button", { name: "Customer details", exact: true }).click();
  const alert = page.locator("#inbox-context-customer").getByText("Avoid oatmeal shampoo");
  await expect(alert).toBeVisible();
  await expect(reply).toBeVisible();
  await expect(reply).toHaveValue("Checking the diary now");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(alert).toHaveCount(0);
  await expect(editor).toHaveValue("Avoid oatmeal shampoo");
  await expect(reply).toHaveValue("Checking the diary now");
});
