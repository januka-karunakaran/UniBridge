import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ResetPasswordPage from "@/app/reset-password/page";
import VerifyEmailPage from "@/app/verify-email/page";
import {
  clearSession,
  loadSession,
  logoutSession,
  refreshSession,
  saveSession,
  type AuthSession,
} from "@/lib/auth-client";

const mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => mockSearchParams,
}));

describe("Web auth session persistence, /reset-password, and /verify-email", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    mockSearchParams.delete("token");
    vi.restoreAllMocks();
  });

  it("persists, loads, and clears auth session in sessionStorage", () => {
    const session: AuthSession = {
      accessToken: "access-123",
      refreshToken: "refresh-456",
      tokenType: "Bearer",
      user: {
        id: "user-1",
        email: "student@uom.lk",
        fullName: "Nimal Perera",
        role: "STUDENT",
        emailVerified: true,
      },
    };

    expect(loadSession()).toBeNull();
    saveSession(session);
    expect(loadSession()).toEqual(session);
    clearSession();
    expect(loadSession()).toBeNull();
  });

  it("calls refresh and logout endpoints", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            accessToken: "new-access",
            refreshToken: "new-refresh",
            tokenType: "Bearer",
            user: {
              id: "user-1",
              email: "student@uom.lk",
              fullName: "Nimal Perera",
              role: "STUDENT",
              emailVerified: true,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ revoked: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    const refreshed = await refreshSession("refresh-456");
    expect(refreshed.accessToken).toBe("new-access");

    const loggedOut = await logoutSession("new-refresh");
    expect(loggedOut.revoked).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("renders /reset-password and validates matching passwords", async () => {
    mockSearchParams.set("token", "reset-tok-1");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ reset: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(<ResetPasswordPage />);
    fireEvent.change(screen.getByLabelText("New Password"), {
      target: { value: "StrongPass#2026" },
    });
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: { value: "StrongPass#2026" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset password" }));

    await waitFor(() => {
      expect(screen.getByText("Password updated")).toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("renders /verify-email and verifies token from query params", async () => {
    mockSearchParams.set("token", "verify-tok-1");
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ verified: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(<VerifyEmailPage />);

    await waitFor(() => {
      expect(screen.getByText("Email verified")).toBeInTheDocument();
    });
  });
});
