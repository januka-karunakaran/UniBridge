import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockUsePathname = vi.fn<() => string | null>(() => "/");

vi.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
}));

import { AppShell } from "@/components/app-shell";

describe("AppShell", () => {
  beforeEach(() => {
    mockUsePathname.mockReturnValue("/");
  });

  it("renders skip link, primary navigation with active route, locale switcher, and main landmark", () => {
    render(
      <AppShell>
        <h1>UniBridge Test Content</h1>
      </AppShell>,
    );

    expect(
      screen.getByRole("link", { name: "Skip to main content" }),
    ).toHaveAttribute("href", "#main-content");
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Capabilities" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(
      screen.getByRole("combobox", { name: "Preferred language" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveTextContent(
      "UniBridge Test Content",
    );
  });

  it("highlights nested route links and renders optional section sidebar", () => {
    mockUsePathname.mockReturnValue("/modules/cs101");

    render(
      <AppShell
        navItems={[
          { href: "/", label: "Home" },
          { href: "/modules", label: "Modules" },
        ]}
        sidebar={<p>Sidebar filters</p>}
      >
        <p>Body</p>
      </AppShell>,
    );

    expect(screen.getByRole("link", { name: "Modules" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(
      screen.getByRole("complementary", { name: "Section navigation" }),
    ).toHaveTextContent("Sidebar filters");
  });

  it("toggles mobile navigation drawer and closes on Escape while restoring focus", () => {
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

    fireEvent.keyDown(window, { key: "Escape" });

    expect(
      screen.queryByRole("navigation", { name: "Mobile navigation" }),
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Open navigation menu" }),
    ).toHaveFocus();
  });
});
