import { expect, test } from "@playwright/test";

test.describe("Web foundation smoke", () => {
  test("renders landing shell without console errors on desktop and mobile", async ({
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
    await expect(
      page
        .getByRole("region", { name: "Multilingual Support" })
        .getByText(/தமிழ்.*සිංහල/),
    ).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    const menuButton = page.getByRole("button", {
      name: "Open navigation menu",
    });
    await expect(menuButton).toBeVisible();
    await menuButton.click();
    await expect(
      page.getByRole("navigation", { name: "Mobile navigation" }),
    ).toBeVisible();

    expect(errors).toEqual([]);
  });
});
