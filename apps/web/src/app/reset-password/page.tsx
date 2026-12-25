"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";

import { AppShell } from "@/components/app-shell";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription } from "@/components/ui/card";
import { confirmPasswordReset } from "@/lib/auth-client";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const [token, setToken] = useState(searchParams.get("token") ?? "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      await confirmPasswordReset(token, newPassword);
      setCompleted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to reset password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Set a new password</h1>
        <CardDescription>
          Enter your one-time reset token and choose a strong new password.
        </CardDescription>
      </div>

      {error ? <AlertBanner tone="error" title="Reset failed" description={error} /> : null}
      {completed ? (
        <AlertBanner
          tone="success"
          title="Password updated"
          description="Your password has been reset. You can now sign in with your new password."
        />
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="reset-token" className="block text-sm font-medium text-slate-800">
            Reset Token
          </label>
          <input
            id="reset-token"
            type="text"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          />
        </div>

        <div>
          <label htmlFor="new-password" className="block text-sm font-medium text-slate-800">
            New Password
          </label>
          <input
            id="new-password"
            type="password"
            required
            minLength={10}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          />
        </div>

        <div>
          <label htmlFor="confirm-password" className="block text-sm font-medium text-slate-800">
            Confirm Password
          </label>
          <input
            id="confirm-password"
            type="password"
            required
            minLength={10}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          />
        </div>

        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? "Updating password..." : "Reset password"}
        </Button>
      </form>

      <div className="border-t border-slate-200 pt-4 text-center text-xs">
        <Link href="/login" className="font-medium text-indigo-700 hover:underline">
          Back to Sign in
        </Link>
      </div>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-md py-6">
        <Suspense fallback={<Card className="p-6 text-sm text-slate-600">Loading...</Card>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </AppShell>
  );
}
