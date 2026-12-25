"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { AppShell } from "@/components/app-shell";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { loginWithPassword, saveSession } from "@/lib/auth-client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const session = await loginWithPassword(email, password);
      saveSession(session);
      setSuccess(`Signed in as ${session.user.email} (${session.user.role}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-md py-6">
        <Card className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Sign in to UniBridge</h1>
            <CardDescription>
              Access your module resources, multilingual AI tutor, and mentorship bookings.
            </CardDescription>
          </div>

          {error ? <AlertBanner tone="error" title="Sign-in failed" description={error} /> : null}
          {success ? <AlertBanner tone="success" title="Authenticated" description={success} /> : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-800">
                University Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-slate-800">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                minLength={8}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            </div>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs">
            <Link href="/forgot-password" className="font-medium text-indigo-700 hover:underline">
              Forgot password?
            </Link>
            <Link href="/register" className="font-medium text-indigo-700 hover:underline">
              Create student account
            </Link>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
