import { fireEvent, render, screen } from "@testing-library/react-native";

import { LocaleSelector } from "../components/locale-selector";
import { resolveMobileLocale, SUPPORTED_MOBILE_LOCALES } from "../lib/locales";
import { MOBILE_COLORS, MOBILE_HIT_TARGET_MIN } from "../theme/tokens";

describe("Mobile design tokens, localization, and accessibility", () => {
  it("defines accessible 44px minimum touch target and semantic colors", () => {
    expect(MOBILE_HIT_TARGET_MIN).toBeGreaterThanOrEqual(44);
    expect(MOBILE_COLORS.primary).toBe("#3730A3");
    expect(MOBILE_COLORS.background).toBe("#F8FAFC");
  });

  it("resolves English, Tamil, and Sinhala locales with fallback", () => {
    expect(SUPPORTED_MOBILE_LOCALES).toHaveLength(3);
    expect(resolveMobileLocale("ta").nativeLabel).toBe("தமிழ்");
    expect(resolveMobileLocale("si").nativeLabel).toBe("සිංහල");
    expect(resolveMobileLocale("unknown").code).toBe("en");
  });

  it("switches locale in LocaleSelector with radio accessibility state", async () => {
    const onSelectLocale = jest.fn();
    await render(<LocaleSelector onSelectLocale={onSelectLocale} />);

    const tamilOption = screen.getByRole("radio", {
      name: "Switch language to Tamil",
    });
    await fireEvent.press(tamilOption);

    expect(onSelectLocale).toHaveBeenCalledWith("ta");
    expect(
      screen.getByRole("radio", { name: "Switch language to Tamil" }).props
        .accessibilityState,
    ).toEqual({ checked: true });
  });
});
