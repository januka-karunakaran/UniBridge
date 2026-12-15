import { expect, test } from "@playwright/test";

test.describe("Web foundation smoke", () => {
  test("renders landing shell, multilingual typography, and zero horizontal overflow", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        name: /Focused university learning, grounded in your course materials/i,
      }),
    ).toBeVisible();

    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
    const langRegion = page.getByRole("region", {
      name: "Multilingual Support",
    });
    await expect(langRegion.locator('[lang="ta"]')).toContainText("தமிழ்");
    await expect(langRegion.locator('[lang="si"]')).toContainText("සිංහල");

    const fontFamily = await page.evaluate(
      () => getComputedStyle(document.body).fontFamily,
    );
    expect(fontFamily).toContain("Noto Sans");

    await page.setViewportSize({ width: 390, height: 844 });
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);

    const menuButton = page.getByRole("button", {
      name: "Open navigation menu",
    });
    await expect(menuButton).toBeVisible();
    await menuButton.click();
    await expect(
      page.getByRole("navigation", { name: "Mobile navigation" }),
    ).toBeVisible();

    await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", {
      name: "Help & Integrity",
    }).click();

    await expect(
      page.getByRole("heading", {
        name: "Help, Privacy & Academic Integrity",
      }),
    ).toBeVisible();
    const helpOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(helpOverflow).toBe(false);

    expect(errors).toEqual([]);
  });
});
