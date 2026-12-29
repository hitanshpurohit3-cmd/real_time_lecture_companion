import type { NavSection } from "../types/navigation";
import { WebSocketTester } from "./WebSocketTester";


interface DashboardViewProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
}

export function DashboardView({
  activeSection,
  onNavigate,
}: DashboardViewProps) {
  if (activeSection !== "dashboard") {
    const sectionCopy: Record<
      Exclude<NavSection, "dashboard">,
      { title: string; description: string }
    > = {
      "live-lecture": {
        title: "Live Lecture",
        description:
          "Real-time captions, speaker notes, and live concept capture will appear here.",
      },
      "lecture-history": {
        title: "Lecture History",
        description:
          "Browse past recordings, transcripts, and study summaries once connected.",
      },
      "mind-maps": {
        title: "Mind Maps",
        description:
          "Review and organize visual topic maps generated from your lectures.",
      },
      settings: {
        title: "Settings",
        description:
          "Configure audio input preferences, layout options, and local defaults.",
      },
    };

    const current = sectionCopy[activeSection];

    return (
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-semibold text-slate-900">
          {current.title}
        </h2>
        <p className="mt-2 text-sm text-slate-600">{current.description}</p>
        <button
          type="button"
          onClick={() => onNavigate("dashboard")}
          className="mt-5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Back to Dashboard
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome section */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <p className="text-xs font-semibold tracking-wide text-indigo-600 uppercase">
          Welcome back
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Ready for your next lecture?
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Capture live notes, revisit past classes, and explore visual mind maps
          in one workspace. This initial view uses placeholder data while your
          backend integration is in progress.
        </p>
      </section>

      {/* Primary placeholder cards */}
      <section
        aria-label="Quick actions and summaries"
        className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
      >
        <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div>
            <span className="inline-flex rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
              Quick Action
            </span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Start New Lecture
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Begin a real-time session to collect transcripts, highlights, and
              key takeaways as you listen.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("live-lecture")}
            className="mt-6 inline-flex w-fit items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Open Live Lecture
          </button>
        </article>

        <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div>
            <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              0 lectures yet
            </span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Recent Lectures
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Your latest completed sessions and summaries will show up here once
              recorded.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("lecture-history")}
            className="mt-6 inline-flex w-fit items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            View History
          </button>
        </article>

        <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div>
            <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              0 maps yet
            </span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Saved Mind Maps
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Access concept graphs generated from your lectures for faster exam
              review.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("mind-maps")}
            className="mt-6 inline-flex w-fit items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Browse Mind Maps
          </button>
        </article>
      </section>
      <WebSocketTester />
    </div>
  );
}