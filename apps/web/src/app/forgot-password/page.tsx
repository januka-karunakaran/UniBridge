"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { AppShell } from "@/components/app-shell";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription } from "@/components/ui/card";
import { requestPasswordReset } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await requestPasswordReset(email);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to process request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-md py-6">
        <Card className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Reset your password</h1>
            <CardDescription>
              Enter your email address and we will send a one-time reset link if an active account exists.
            </CardDescription>
          </div>

          {error ? <AlertBanner tone="error" title="Request failed" description={error} /> : null}
          {submitted ? (
            <AlertBanner
              tone="info"
              title="Reset request accepted"
              description="If an active account matches that email, a one-time reset token has been issued."
            />
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-sm font-medium text-slate-800">
                University Email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            </div>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Sending request..." : "Send reset link"}
            </Button>
          </form>

          <div className="border-t border-slate-200 pt-4 text-center text-xs">
            <Link href="/login" className="font-medium text-indigo-700 hover:underline">
              Back to Sign in
            </Link>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
