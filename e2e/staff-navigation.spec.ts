import { expect, test } from "@playwright/test";

test("staff navigation and creation stay accessible across widths", async ({ page }) => {
  await page.goto("/staff/today");
  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 599, 600, 768, 912, 1024, 1120, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 820 });
    const links = nav.getByRole("link");
    await expect(links).toHaveCount(5);
    for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 1 });
    expect(await links.evaluateAll(nodes => nodes.filter(n => n.scrollWidth > n.clientWidth + 1).map(n => n.textContent))).toEqual([]);
    const account = page.getByRole("button", { name: "Account menu" });
    await account.click();
    await expect(page.getByRole("link", { name: "Reports" })).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Escape");
    await expect(account).toBeFocused();
  }
  await page.setViewportSize({ width: 375, height: 740 });
  await page.getByRole("button", { name: "New", exact: true }).click();
  const menu = page.getByRole("group", { name: "New", exact: true });
  await expect(menu.getByRole("button")).toHaveText(["New booking", "New customer", "New dog", "New message"]);
  await menu.getByText("New message").click();
  await expect(page.getByRole("dialog", { name: "New WhatsApp message" })).toBeVisible();
  await expect(page).not.toHaveURL(/compose=new/);
});

test("phone New actions open their forms and Reports lives in Account", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/staff/today");
  const create = page.getByRole("button", { name: "New", exact: true });
  for (const label of ["New customer", "New dog", "New booking"]) {
    await create.click();
    await page.getByRole("group", { name: "New", exact: true }).getByRole("button", { name: label }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    if (label === "New customer") await expect(dialog.getByText(/Add customer · Step 1/)).toBeVisible();
    if (label === "New dog") await expect(dialog.getByLabel(/Dog name/)).toBeVisible();
    if (label === "New booking") await expect(dialog).toHaveAccessibleName("New booking");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  }
  await page.getByRole("button", { name: "Account menu" }).click();
  await page.getByRole("link", { name: "Reports" }).click();
  await expect(page).toHaveURL(/\/staff\/reports/);
  await expect(page.getByRole("group", { name: "Account menu" })).toBeHidden();
});

test("the Inbox number stays beside its own label or icon at every nav layout", async ({ page }) => {
  for (const path of ["/staff/today", "/staff/inbox"]) {
    await page.goto(path);
    for (const [width, height] of [[360, 780], [466, 678], [626, 890], [890, 626], [1024, 768], [1280, 800], [1920, 913]]) {
      await page.setViewportSize({ width, height });
      const link = page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: /^Inbox/ });
      await expect(link.locator(".staff-count")).toBeVisible();
      await expect.poll(() => link.evaluate((element) => {
        const badge = element.querySelector(".staff-count")!.getBoundingClientRect();
        const icon = element.querySelector(".staff-nav-icon")!.getBoundingClientRect();
        const text = [...element.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.textContent?.trim())!;
        const range = document.createRange();
        range.selectNode(text);
        const label = range.getBoundingClientRect();
        const tab = element.getBoundingClientRect();
        const stacked = icon.height > 0 && icon.bottom <= label.top + 4;
        const gap = badge.left - (stacked ? icon.right : label.right);
        const inside = badge.left >= tab.left && badge.right <= tab.right + 0.5;
        const clearOfLabel = !stacked || badge.bottom <= label.top + 2;
        return inside && clearOfLabel && Math.abs(gap) <= 8 ? "beside" : JSON.stringify({ stacked, gap, inside, clearOfLabel });
      }), `${path} at ${width}x${height}`).toBe("beside");
    }
  }
});
