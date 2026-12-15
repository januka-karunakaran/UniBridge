import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { SUPPORTED_LOCALES } from "@/lib/locales";

const PLANNED_MODULES = [
  {
    badge: "Resources",
    title: "Module Resource Library",
    description:
      "Organize lecture notes, slides, tutorials, and past papers by university, programme, semester, and module with private, module-shared, or link-restricted access.",
  },
  {
    badge: "AI Tutor",
    title: "Source-Grounded Multilingual Tutor",
    description:
      "Ask questions against authorized course documents in Tamil, Sinhala, or simple English while preserving technical terminology and citing real page references.",
  },
  {
    badge: "Mentorship",
    title: "Peer Mentors & Session Booking",
    description:
      "Discover module mentors by language and availability, reserve conflict-safe slots, and collaborate in participant-only session rooms.",
  },
  {
    badge: "Planning",
    title: "Assignment Planning & Study Goals",
    description:
      "Break down briefs into milestones, receive integrity-safe hints and checklists, and track weekly study targets and reminders.",
  },
] as const;

export default function HomePage() {
  return (
    <AppShell>
      <section id="overview" className="space-y-4 pb-8">
        <Badge tone="accent">Web Foundation Active</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Focused university learning, grounded in your course materials
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-700">
          UniBridge brings together structured module resources, a
          permission-aware multilingual AI tutor, and peer mentorship for Sri
          Lankan university students working across English, Tamil, and Sinhala.
        </p>

        <AlertBanner
          tone="info"
          title="Foundation release — incremental rollout"
          description="This deployment establishes the verified web shell, multilingual typography, and API transport contracts. Authentication, uploads, tutor chat, and booking workflows are being enabled in tracked releases."
          action={
            <Link
              href="/help"
              className="inline-flex items-center justify-center rounded-lg border border-sky-300 bg-white px-3.5 py-2 text-xs font-semibold text-sky-900 hover:bg-sky-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              Read Help & Integrity Policy
            </Link>
          }
        />
      </section>

      <section
        id="capabilities"
        aria-labelledby="capabilities-heading"
        className="border-t border-slate-200 py-8"
      >
        <h2
          id="capabilities-heading"
          className="text-xl font-semibold text-slate-900"
        >
          Core Platform Capabilities
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {PLANNED_MODULES.map((item) => (
            <Card key={item.title} className="space-y-2">
              <Badge tone="primary">{item.badge}</Badge>
              <CardTitle>{item.title}</CardTitle>
              <CardDescription>{item.description}</CardDescription>
            </Card>
          ))}
        </div>
      </section>

      <section
        id="languages"
        aria-labelledby="languages-heading"
        className="border-t border-slate-200 py-8"
      >
        <h2
          id="languages-heading"
          className="text-xl font-semibold text-slate-900"
        >
          Multilingual Support
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-700">
          Designed for university learners working across Simple English, தமிழ்
          (Tamil), and සිංහල (Sinhala) while keeping core technical terms
          intact.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {SUPPORTED_LOCALES.map((locale) => (
            <article
              key={locale.code}
              lang={locale.code}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-indigo-800">
                  {locale.nativeLabel}
                </span>
                <Badge>{locale.code.toUpperCase()}</Badge>
              </div>
              <p className="mt-2 text-sm font-medium text-slate-900">
                {locale.sampleHeading}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {locale.sampleTermNote}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="integrity"
        aria-labelledby="integrity-heading"
        className="border-t border-slate-200 py-8"
      >
        <h2
          id="integrity-heading"
          className="text-xl font-semibold text-slate-900"
        >
          Academic Integrity & Privacy
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-700">
          UniBridge is built to aid genuine understanding—not to replace
          official university systems, automate grading, or generate deceptive
          ready-to-submit assignment answers. Private lecture uploads and AI
          histories remain isolated to authorized users.
        </p>
        <div className="mt-4">
          <Link
            href="/help#academic-integrity"
            className="text-sm font-semibold text-indigo-700 underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded"
          >
            Review full Help, Privacy & Integrity Guidelines →
          </Link>
        </div>
      </section>
    </AppShell>
  );
}
