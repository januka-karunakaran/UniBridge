import type { Metadata } from "next";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Help & Academic Integrity — UniBridge",
  description:
    "How UniBridge supports multilingual study workflows, privacy isolation, and academic integrity boundaries.",
};

const HELP_SECTIONS = [
  { href: "#getting-started", label: "Getting Started" },
  { href: "#language-policy", label: "Multilingual Learning" },
  { href: "#academic-integrity", label: "Academic Integrity" },
  { href: "#privacy-access", label: "Privacy & Access Scopes" },
  { href: "#release-status", label: "Current Rollout Status" },
] as const;

export default function HelpPage() {
  const sidebar = (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        Guide Sections
      </p>
      <ul className="space-y-1.5 text-sm">
        {HELP_SECTIONS.map((section) => (
          <li key={section.href}>
            <a
              href={section.href}
              className="block rounded-md px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
      <div className="border-t border-slate-200 pt-3">
        <Link
          href="/"
          className="text-xs font-semibold text-indigo-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded"
        >
          ← Back to Platform Overview
        </Link>
      </div>
    </div>
  );

  return (
    <AppShell sidebar={sidebar}>
      <div className="space-y-8">
        <section
          aria-labelledby="help-page-title"
          className="space-y-3 border-b border-slate-200 pb-6"
        >
          <Badge tone="primary">Documentation & Safeguards</Badge>
          <h1
            id="help-page-title"
            className="text-3xl font-bold tracking-tight text-slate-900"
          >
            Help, Privacy & Academic Integrity
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-700">
            Clear guidance on what UniBridge does, how uploaded module materials
            are protected, and why academic integrity guardrails are enforced by
            design.
          </p>
        </section>

        <section
          id="getting-started"
          aria-labelledby="getting-started-heading"
          className="space-y-3"
        >
          <h2
            id="getting-started-heading"
            className="text-xl font-semibold text-slate-900"
          >
            1. Getting Started & Study Workflow
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardTitle>Course Pack First</CardTitle>
              <CardDescription>
                Organize slides, lab sheets, and tutorial notes inside the
                matching university module. When documents are indexed, tutor
                explanations stay anchored to those approved sources and cite
                page references.
              </CardDescription>
            </Card>
            <Card>
              <CardTitle>Guidance Before Answers</CardTitle>
              <CardDescription>
                Use the assignment planner to break complex coursework into
                milestones, rubrics, and concept checklists—and book peer mentor
                slots when human discussion is the right next step.
              </CardDescription>
            </Card>
          </div>
        </section>

        <section
          id="language-policy"
          aria-labelledby="language-policy-heading"
          className="space-y-3 border-t border-slate-200 pt-6"
        >
          <h2
            id="language-policy-heading"
            className="text-xl font-semibold text-slate-900"
          >
            2. Bilingual & Trilingual Terminology Policy
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-700">
            UniBridge supports Simple English, தமிழ் (Tamil), and සිංහල
            (Sinhala) explanations while deliberately keeping established
            engineering, medical, scientific, and code identifiers intact so
            your exam terminology always matches your lecture slides.
          </p>
        </section>

        <section
          id="academic-integrity"
          aria-labelledby="academic-integrity-heading"
          className="space-y-3 border-t border-slate-200 pt-6"
        >
          <h2
            id="academic-integrity-heading"
            className="text-xl font-semibold text-slate-900"
          >
            3. Academic Integrity Boundaries
          </h2>
          <AlertBanner
            tone="warning"
            title="Study companion only — never an assignment ghostwriter"
            description="UniBridge refuses requests to generate deceptive ready-to-submit essays, lab reports, or exam answers, and never fabricates citations or replaces official LMS submissions or grading."
          />
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
            <li>
              Explanations must cite accessible module chunks or clearly state
              when supporting material is missing.
            </li>
            <li>
              Assessment guidance focuses on structure, study steps, and
              conceptual hints rather than completed deliverables.
            </li>
            <li>
              Official marks, transcripts, and formal enrollment records remain
              strictly within your university’s official portals.
            </li>
          </ul>
        </section>

        <section
          id="privacy-access"
          aria-labelledby="privacy-access-heading"
          className="space-y-3 border-t border-slate-200 pt-6"
        >
          <h2
            id="privacy-access-heading"
            className="text-xl font-semibold text-slate-900"
          >
            4. Privacy & Document Access Controls
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardTitle>Private by Default</CardTitle>
              <CardDescription>
                Files stored in private storage buckets are never exposed via
                unguarded public URLs; authorized downloads use short-lived
                signed URLs or verified backend streams.
              </CardDescription>
            </Card>
            <Card>
              <CardTitle>Isolated AI History & Mentorship Rooms</CardTitle>
              <CardDescription>
                AI tutor threads remain scoped to their owning student, and
                mentorship booking notes and rooms are restricted strictly to
                booking participants.
              </CardDescription>
            </Card>
          </div>
        </section>

        <section
          id="release-status"
          aria-labelledby="release-status-heading"
          className="space-y-3 border-t border-slate-200 pt-6"
        >
          <h2
            id="release-status-heading"
            className="text-xl font-semibold text-slate-900"
          >
            5. Honest Rollout & Support Status
          </h2>
          <AlertBanner
            tone="info"
            title="Active Phase: Web & Platform Foundation"
            description="No institutional LMS credentials are collected here yet. Authentication, document ingestion, tutor chat, and peer booking modules are added progressively once security and CI checks pass."
          />
        </section>
      </div>
    </AppShell>
  );
}
