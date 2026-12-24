import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

const WORKSPACE_SECTIONS = [
  {
    badge: "Taxonomy",
    title: "Universities & Modules",
    description: "Browse Sri Lankan university programmes and semester modules.",
    href: "/#capabilities",
  },
  {
    badge: "Resources",
    title: "Course Pack Library",
    description: "Upload private or module-shared lecture notes and past papers.",
    href: "/help#privacy-access",
  },
  {
    badge: "AI Tutor",
    title: "Source-Grounded Tutor",
    description: "Ask questions in English, தமிழ், or සිංහල with page citations.",
    href: "/help#academic-integrity",
  },
  {
    badge: "Mentors & Goals",
    title: "Peer Bookings & Study Goals",
    description: "Reserve conflict-safe mentor slots and track weekly study hours.",
    href: "/login",
  },
] as const;

export default function DashboardPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div className="space-y-2">
          <Badge tone="primary">Student Workspace</Badge>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Study Dashboard
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Unified access to your university modules, private course packs,
            multilingual AI tutor, peer mentorship bookings, and weekly study
            goals.
          </p>
        </div>

        <AlertBanner
          tone="info"
          title="Sign in to sync your personal study data"
          description="Authenticate via /login to load your enrolled modules, private uploads, and mentor bookings."
          action={
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-lg border border-sky-300 bg-white px-3.5 py-2 text-xs font-semibold text-sky-900 hover:bg-sky-100"
            >
              Sign in
            </Link>
          }
        />

        <div className="grid gap-4 sm:grid-cols-2">
          {WORKSPACE_SECTIONS.map((section) => (
            <Card key={section.title} className="space-y-2">
              <Badge tone="accent">{section.badge}</Badge>
              <CardTitle>{section.title}</CardTitle>
              <CardDescription>{section.description}</CardDescription>
              <div className="pt-1">
                <Link
                  href={section.href}
                  className="text-xs font-semibold text-indigo-700 hover:underline"
                >
                  Open {section.badge} →
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
