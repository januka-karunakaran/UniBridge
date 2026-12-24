import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";

import MobileLoginScreen from "../app/login";
import { MobileApiClient } from "../lib/api-client";

describe("Mobile Auth Screens", () => {
  it("submits credentials on MobileLoginScreen and displays authenticated banner", async () => {
    const fetchMock = jest.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        accessToken: "tok",
        refreshToken: "ref",
        tokenType: "Bearer",
        user: {
          id: "u1",
          email: "student@uni.lk",
          fullName: "Nimal",
          role: "STUDENT",
        },
      }),
    })) as unknown as typeof fetch;

    const client = new MobileApiClient({
      baseUrl: "http://127.0.0.1:4000",
      fetchImpl: fetchMock,
    });
    const onAuthenticated = jest.fn();

    await render(
      <MobileLoginScreen client={client} onAuthenticated={onAuthenticated} />,
    );

    await fireEvent.changeText(
      screen.getByLabelText("University Email"),
      "student@uni.lk",
    );
    await fireEvent.changeText(
      screen.getByLabelText("Password"),
      "StrongPass!123",
    );
    await fireEvent.press(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(screen.getByText("Signed in as student@uni.lk")).toBeTruthy();
    });
    expect(onAuthenticated).toHaveBeenCalledWith("student@uni.lk");
  });
});
