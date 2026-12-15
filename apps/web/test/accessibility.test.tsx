import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const mockUsePathname = vi.fn<() => string>(() => "/");

vi.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
}));

import HelpPage from "@/app/help/page";
import HomePage from "@/app/page";

function assertAccessibleHeadingOrder(container: HTMLElement) {
  const headings = Array.from(
    container.querySelectorAll<HTMLHeadingElement>("h1, h2, h3, h4, h5, h6"),
  );
  const h1Count = headings.filter((h) => h.tagName === "H1").length;
  expect(h1Count).toBe(1);

  let previousLevel = 0;
  for (const heading of headings) {
    const level = Number(heading.tagName.slice(1));
    if (previousLevel > 0) {
      expect(level).toBeLessThanOrEqual(previousLevel + 1);
    }
    previousLevel = level;
  }
}

describe("Web accessibility structure & landmark checks", () => {
  it("maintains valid landmark regions, single H1, heading order, and labeled controls on /", () => {
    mockUsePathname.mockReturnValue("/");
    const { container } = render(<HomePage />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    assertAccessibleHeadingOrder(container);

    const localeSelect = screen.getByLabelText("Preferred language");
    expect(localeSelect.tagName).toBe("SELECT");
    expect(localeSelect).toHaveAttribute("id", "ub-locale-select");
  });

  it("maintains valid landmark regions, sidebar landmark, and heading hierarchy on /help", () => {
    mockUsePathname.mockReturnValue("/help");
    const { container } = render(<HelpPage />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(
      screen.getByRole("complementary", { name: "Section navigation" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    assertAccessibleHeadingOrder(container);

    const links = screen.getAllByRole("link");
    for (const link of links) {
      expect(link).toHaveAccessibleName();
    }
  });
});
