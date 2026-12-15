import { AppShell } from "@/components/app-shell";
import { SUPPORTED_LOCALES } from "@/lib/locales";

const PLANNED_MODULES = [
  {
    title: "Module Resource Library",
    description:
      "Organize lecture notes, slides, tutorials, and past papers by university, programme, semester, and module with private, module-shared, or link-restricted access.",
  },
  {
    title: "Source-Grounded Multilingual Tutor",
    description:
      "Ask questions against authorized course documents in Tamil, Sinhala, or simple English while preserving technical terminology and citing real page references.",
  },
  {
    title: "Peer Mentors & Session Booking",
    description:
      "Discover module mentors by language and availability, reserve conflict-safe slots, and collaborate in participant-only session rooms.",
  },
  {
    title: "Assignment Planning & Study Goals",
    description:
      "Break down briefs into milestones, receive integrity-safe hints and checklists, and track weekly study targets and reminders.",
  },
];

export default function HomePage() {
  return (
    <AppShell>
      <section id="overview" className="space-y-4 pb-8">
        <span className="inline-flex items-center rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
          Web Foundation Active
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Focused university learning, grounded in your course materials
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-700">
          UniBridge brings together structured module resources, a permission-aware
          multilingual AI tutor, and peer mentorship. This initial release
          establishes the Next.js application shell and typed API transport; domain
          workflows are being delivered incrementally.
        </p>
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
            <article
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <h3 className="text-base font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </article>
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
          (Tamil), and සිංහල (Sinhala) while keeping core technical terms intact.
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
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                  {locale.code.toUpperCase()}
                </span>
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
          UniBridge is built to aid genuine understanding—not to replace official
          university systems, automate grading, or generate deceptive ready-to-submit
          assignment answers. Private lecture uploads and AI histories remain
          isolated to authorized users.
        </p>
      </section>
    </AppShell>
  );
}
