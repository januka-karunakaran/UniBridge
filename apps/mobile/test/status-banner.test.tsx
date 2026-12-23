import { render, screen } from "@testing-library/react-native";

import { StatusBanner } from "../components/status-banner";

describe("StatusBanner", () => {
  it("renders info and warning banners with appropriate accessibility roles", async () => {
    const { rerender } = await render(
      <StatusBanner
        tone="info"
        title="Connected"
        description="API health verified."
      />,
    );

    expect(screen.getAllByRole("text").length).toBeGreaterThan(0);
    expect(screen.getByText("Connected")).toBeTruthy();

    await rerender(
      <StatusBanner
        tone="warning"
        title="Offline"
        description="Cached study view only."
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("Offline")).toBeTruthy();
  });
});
