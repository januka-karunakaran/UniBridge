import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "small-mobile", width: 320, height: 568 },
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 800 },
] as const;

const ROUTES = ["/", "/help"] as const;

test.describe("Responsive viewports & keyboard accessibility", () => {
  for (const route of ROUTES) {
    for (const viewport of VIEWPORTS) {
      test(`renders ${route} cleanly without horizontal overflow at ${viewport.name} (${viewport.width}x${viewport.height})`, async ({
        page,
      }) => {
        const errors: string[] = [];
        page.on("pageerror", (err) => errors.push(err.message));

        await page.setViewportSize({
          width: viewport.width,
          height: viewport.height,
        });
        await page.goto(route);

        const layoutAudit = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          h1Count: document.querySelectorAll("h1").length,
          hasMain: !!document.querySelector("main#main-content"),
          hasHeader: !!document.querySelector("header"),
          hasFooter: !!document.querySelector("footer"),
        }));

        expect(layoutAudit.scrollWidth).toBeLessThanOrEqual(
          layoutAudit.innerWidth,
        );
        expect(layoutAudit.h1Count).toBe(1);
        expect(layoutAudit.hasMain).toBe(true);
        expect(layoutAudit.hasHeader).toBe(true);
        expect(layoutAudit.hasFooter).toBe(true);
        expect(errors).toEqual([]);
      });
    }
  }

  test("supports keyboard skip link, Escape on mobile menu, and locale switching", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await page.keyboard.press("Tab");
    const focusedText = await page.evaluate(
      () => document.activeElement?.textContent?.trim() ?? "",
    );
    expect(focusedText).toBe("Skip to main content");

    const menuButton = page.getByRole("button", {
      name: "Open navigation menu",
    });
    await menuButton.click();
    await expect(
      page.getByRole("navigation", { name: "Mobile navigation" }),
    ).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("navigation", { name: "Mobile navigation" }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Open navigation menu" }),
    ).toBeFocused();

    const localeSelect = page.getByRole("combobox", {
      name: "Preferred language",
    });
    await localeSelect.selectOption("ta");
    expect(await page.evaluate(() => document.documentElement.lang)).toBe("ta");

    await localeSelect.selectOption("si");
    expect(await page.evaluate(() => document.documentElement.lang)).toBe("si");
  });
});
