import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

describe("Web UI primitives", () => {
  it("renders accessible Button variants with safe default type", () => {
    const onClick = vi.fn();
    render(
      <Button variant="secondary" size="sm" onClick={onClick}>
        Save draft
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Save draft" });
    expect(button).toHaveAttribute("type", "button");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders Badge and Card primitives", () => {
    render(
      <Card>
        <Badge tone="accent">Verified</Badge>
        <CardTitle>Course Pack</CardTitle>
        <CardDescription>Grounded academic materials.</CardDescription>
      </Card>,
    );

    expect(screen.getByText("Verified")).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 3, name: "Course Pack" }),
    ).toBeVisible();
    expect(screen.getByText("Grounded academic materials.")).toBeVisible();
  });

  it("maps AlertBanner severity to status vs alert ARIA roles", () => {
    const { rerender } = render(
      <AlertBanner
        tone="info"
        title="Ready"
        description="API connected"
        action={<Button size="sm">Retry</Button>}
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Ready");
    expect(screen.getByRole("button", { name: "Retry" })).toBeVisible();

    rerender(
      <AlertBanner
        tone="error"
        title="Connection lost"
        description="Database unreachable"
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Connection lost");
  });

  it("renders EmptyState with heading, description, and optional action", () => {
    render(
      <EmptyState
        title="No glossary entries"
        description="Select a module to inspect bilingual terminology."
        action={<Button>Browse modules</Button>}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 3, name: "No glossary entries" }),
    ).toBeVisible();
    expect(
      screen.getByText("Select a module to inspect bilingual terminology."),
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "Browse modules" })).toBeVisible();
  });

  it("switches locales cleanly and updates document lang and polite announcement", () => {
    const onChangeLocale = vi.fn();
    render(<LocaleSwitcher onChangeLocale={onChangeLocale} />);

    const select = screen.getByRole("combobox", {
      name: "Preferred language",
    });
    expect(select).toHaveValue("en");
    expect(screen.getByText("Active language: English")).toBeInTheDocument();

    fireEvent.change(select, { target: { value: "ta" } });

    expect(select).toHaveValue("ta");
    expect(document.documentElement.lang).toBe("ta");
    expect(onChangeLocale).toHaveBeenCalledWith("ta");
    expect(screen.getByText("Active language: Tamil")).toBeInTheDocument();

    fireEvent.change(select, { target: { value: "si" } });
    expect(select).toHaveValue("si");
    expect(document.documentElement.lang).toBe("si");
    expect(onChangeLocale).toHaveBeenCalledWith("si");
    expect(screen.getByText("Active language: Sinhala")).toBeInTheDocument();
  });
});
