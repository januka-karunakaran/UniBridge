import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/login",
}));

import ForgotPasswordPage from "@/app/forgot-password/page";
import LoginPage from "@/app/login/page";
import RegisterPage from "@/app/register/page";

describe("Web Auth Pages", () => {
  it("renders LoginPage and submits credentials", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        accessToken: "tok",
        refreshToken: "ref",
        tokenType: "Bearer",
        user: {
          id: "u1",
          email: "student@uni.lk",
          fullName: "Nimal",
          role: "STUDENT",
          emailVerified: true,
        },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText("University Email"), {
      target: { value: "student@uni.lk" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "StrongPass!123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(
        "Signed in as student@uni.lk (STUDENT).",
      );
    });
    vi.unstubAllGlobals();
  });

  it("renders RegisterPage and ForgotPasswordPage with accessible forms", () => {
    const { unmount } = render(<RegisterPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Create your UniBridge account" }),
    ).toBeVisible();
    unmount();

    render(<ForgotPasswordPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Reset your password" }),
    ).toBeVisible();
  });
});
