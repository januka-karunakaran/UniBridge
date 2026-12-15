import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AppShell } from "@/components/app-shell";

describe("AppShell", () => {
  it("renders skip link, primary navigation, and main landmark", () => {
    render(
      <AppShell>
        <h1>UniBridge Test Content</h1>
      </AppShell>,
    );

    expect(
      screen.getByRole("link", { name: "Skip to main content" }),
    ).toHaveAttribute("href", "#main-content");
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeVisible();
    expect(screen.getByRole("main")).toHaveTextContent(
      "UniBridge Test Content",
    );
  });

  it("toggles mobile navigation drawer with accessible aria-expanded state", () => {
    render(
      <AppShell>
        <p>Body</p>
      </AppShell>,
    );

    const toggle = screen.getByRole("button", { name: "Open navigation menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("navigation", { name: "Mobile navigation" }),
    ).toBeNull();

    fireEvent.click(toggle);

    const closeBtn = screen.getByRole("button", {
      name: "Close navigation menu",
    });
    expect(closeBtn).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("navigation", { name: "Mobile navigation" }),
    ).toBeInTheDocument();
  });
});
