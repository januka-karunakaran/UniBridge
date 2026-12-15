import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/help",
}));

import HelpPage from "@/app/help/page";
import HomePage from "@/app/page";

describe("Public landing and help pages", () => {
  it("renders landing page with honest foundation status, capabilities, and link to /help", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Focused university learning, grounded in your course materials/i,
      }),
    ).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent(
      /Foundation release — incremental rollout/i,
    );
    expect(
      screen.getByRole("link", { name: /Read Help & Integrity Policy/i }),
    ).toHaveAttribute("href", "/help");
    expect(
      screen.getByRole("region", { name: "Academic Integrity & Privacy" }),
    ).toHaveTextContent(/not to replace official university systems/i);
  });

  it("renders help page with sidebar navigation, multilingual policy, and integrity disclosures", () => {
    render(<HelpPage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Help, Privacy & Academic Integrity",
      }),
    ).toBeVisible();
    expect(
      screen.getByRole("complementary", { name: "Section navigation" }),
    ).toBeVisible();
    expect(screen.getByRole("alert")).toHaveTextContent(
      /Study companion only — never an assignment ghostwriter/i,
    );
    expect(
      screen.getByRole("region", { name: /Bilingual & Trilingual/i }),
    ).toHaveTextContent(/தமிழ்/);
    expect(
      screen.getByRole("region", { name: /Bilingual & Trilingual/i }),
    ).toHaveTextContent(/සිංහල/);
  });
});
