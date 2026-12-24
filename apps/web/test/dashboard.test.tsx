import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
}));

import DashboardPage from "@/app/dashboard/page";

describe("DashboardPage", () => {
  it("renders student study workspace cards and sign-in banner", () => {
    render(<DashboardPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Study Dashboard" }),
    ).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Sign in to sync your personal study data",
    );
    expect(
      screen.getByRole("heading", { level: 3, name: "Course Pack Library" }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 3, name: "Source-Grounded Tutor" }),
    ).toBeVisible();
  });
});
