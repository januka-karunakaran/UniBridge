"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";

import { AppShell } from "@/components/app-shell";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription } from "@/components/ui/card";
import { verifyEmail } from "@/lib/auth-client";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get("token") ?? "";
  const [token, setToken] = useState(initialToken);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [submitting, setSubmitting] = useState(Boolean(initialToken));

  useEffect(() => {
    if (!initialToken) {
      return;
    }
    let active = true;
    verifyEmail(initialToken)
      .then(() => {
        if (active) {
          setVerified(true);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to verify email.");
        }
      })
      .finally(() => {
        if (active) {
          setSubmitting(false);
        }
      });
    return () => {
      active = false;
    };
  }, [initialToken]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await verifyEmail(token);
      setVerified(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to verify email.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Verify your email</h1>
        <CardDescription>
          Confirm your university email address to activate your UniBridge account.
        </CardDescription>
      </div>

      {error ? <AlertBanner tone="error" title="Verification failed" description={error} /> : null}
      {verified ? (
        <AlertBanner
          tone="success"
          title="Email verified"
          description="Your email address has been verified. You can now sign in."
        />
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="verify-token" className="block text-sm font-medium text-slate-800">
            Verification Token
          </label>
          <input
            id="verify-token"
            type="text"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          />
        </div>

        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? "Verifying..." : "Verify email"}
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

export default function VerifyEmailPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-md py-6">
        <Suspense fallback={<Card className="p-6 text-sm text-slate-600">Loading...</Card>}>
          <VerifyEmailContent />
        </Suspense>
      </div>
    </AppShell>
  );
}
