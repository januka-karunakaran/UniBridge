import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";

import MobileLoginScreen from "../app/login";
import MobileRegisterScreen from "../app/register";
import MobileResetPasswordScreen from "../app/reset-password";
import { MobileApiClient } from "../lib/api-client";
import { createMemoryTokenStorage } from "../lib/token-storage";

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

  it("registers a student on MobileRegisterScreen", async () => {
    const fetchMock = jest.fn(async () => ({
      ok: true,
      status: 201,
      json: async () => ({
        user: {
          id: "u2",
          email: "newstudent@uni.lk",
          fullName: "Kavindi Silva",
          role: "STUDENT",
        },
        verificationRequired: true,
      }),
    })) as unknown as typeof fetch;

    const client = new MobileApiClient({
      baseUrl: "http://127.0.0.1:4000",
      fetchImpl: fetchMock,
    });
    const onRegistered = jest.fn();

    await render(
      <MobileRegisterScreen client={client} onRegistered={onRegistered} />,
    );

    await fireEvent.changeText(
      screen.getByLabelText("Full Name"),
      "Kavindi Silva",
    );
    await fireEvent.changeText(
      screen.getByLabelText("University Email"),
      "newstudent@uni.lk",
    );
    await fireEvent.changeText(
      screen.getByLabelText("Password"),
      "StrongPass!123",
    );
    await fireEvent.press(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(
        screen.getByText("Account created for newstudent@uni.lk"),
      ).toBeTruthy();
    });
    expect(onRegistered).toHaveBeenCalledWith("newstudent@uni.lk");
  });

  it("resets password on MobileResetPasswordScreen and saves/clears token storage", async () => {
    const storage = createMemoryTokenStorage();
    await storage.saveSession({
      accessToken: "tok",
      refreshToken: "ref",
      tokenType: "Bearer",
      user: { id: "u1", email: "student@uni.lk", fullName: "Nimal", role: "STUDENT" },
    });
    expect((await storage.loadSession())?.accessToken).toBe("tok");
    await storage.clearSession();
    expect(await storage.loadSession()).toBeNull();

    const fetchMock = jest.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ reset: true }),
    })) as unknown as typeof fetch;

    const client = new MobileApiClient({
      baseUrl: "http://127.0.0.1:4000",
      fetchImpl: fetchMock,
    });
    const onPasswordReset = jest.fn();

    await render(
      <MobileResetPasswordScreen
        client={client}
        initialToken="reset-tok-1"
        onPasswordReset={onPasswordReset}
      />,
    );

    await fireEvent.changeText(
      screen.getByLabelText("New Password"),
      "NewStrongPass!123",
    );
    await fireEvent.changeText(
      screen.getByLabelText("Confirm Password"),
      "NewStrongPass!123",
    );
    await fireEvent.press(screen.getByRole("button", { name: "Reset password" }));

    await waitFor(() => {
      expect(screen.getByText("Your password has been updated.")).toBeTruthy();
    });
    expect(onPasswordReset).toHaveBeenCalled();
  });
});
