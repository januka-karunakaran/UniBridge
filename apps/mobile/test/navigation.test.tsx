import { render, screen } from "@testing-library/react-native";

import HelpScreen from "../app/(tabs)/help";
import HomeScreen from "../app/(tabs)/index";
import StudyScreen from "../app/(tabs)/study";

describe("Mobile foundation screens", () => {
  it("renders HomeScreen with multilingual foundation copy", async () => {
    await render(<HomeScreen />);
    expect(screen.getByText("Mobile Foundation Active")).toBeTruthy();
    expect(
      screen.getByText(
        "Focused university learning, grounded in your course materials",
      ),
    ).toBeTruthy();
  });

  it("renders StudyScreen with honest rollout message", async () => {
    await render(<StudyScreen />);
    expect(screen.getByText("Study Modules & Tutor")).toBeTruthy();
    expect(screen.getByText("Source-Grounded Study")).toBeTruthy();
  });

  it("renders HelpScreen with academic integrity and privacy disclosures", async () => {
    await render(<HelpScreen />);
    expect(
      screen.getByText("Help, Privacy & Academic Integrity"),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Study companion only — never an assignment ghostwriter",
      ),
    ).toBeTruthy();
  });
});
