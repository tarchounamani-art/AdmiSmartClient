
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpenCheck, Clock3, Languages } from "lucide-react";
import { toast } from "react-toastify";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { CandidateTestSession, SessionStatus } from "@/entities/Session";
import { testSessionService } from "@/services/testSessionService";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function SessionStatusBadge({ status }: { status: SessionStatus }) {
  const styles: Record<SessionStatus, { label: string; badge: string; dot: string }> = {
    IN_PROGRESS: { label: "In progress", badge: "bg-amber-50 text-amber-800", dot: "bg-amber-500" },
    COMPLETED: { label: "Completed", badge: "bg-emerald-50 text-emerald-800", dot: "bg-emerald-600" },
    ABANDONED: { label: "Abandoned", badge: "bg-gray-100 text-gray-700", dot: "bg-gray-500" },
    EXPIRED: { label: "Expired", badge: "bg-red-50 text-red-800", dot: "bg-red-600" },
  };
  const style = styles[status];

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${style.badge}`}>
      <span className={`size-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}

export default function LangTest() {
  const [sessions, setSessions] = useState<CandidateTestSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchSessions = async () => {
      try {
        const result = await testSessionService.getTestsByCandidat();
        if (active) setSessions(result);
      } catch (error: unknown) {
        if (active) {
          toast.error(error instanceof Error ? error.message : "Unable to load your test sessions.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void fetchSessions();
    return () => {
      active = false;
    };
  }, []);

  const recentSessions = sessions
    .filter((session) => session.testCategory === "CECRL")
    .slice(0, 4);
  const hasActiveSession = recentSessions.some(
    (session) => session.status === "IN_PROGRESS" && !session.completed,
  );

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="border-b border-gray-200 pb-5">
        <p className="text-xs font-semibold uppercase text-red-700">Assessments</p>
        <h1 className="mt-1 font-heading text-2xl font-semibold text-gray-950 sm:text-3xl">
          Language tests
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-gray-600">
          Review your English and French CEFR assessments and start a new attempt.
        </p>
      </header>

      <section aria-label="Start an assessment" className="overflow-hidden rounded-lg bg-gray-950 text-white">
        <div className="grid gap-6 border-l-4 border-red-600 px-5 py-6 sm:px-7 sm:py-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase text-red-300">Next step</p>
            <h2 className="mt-2 font-heading text-xl font-semibold sm:text-2xl">
              Ready to assess your language level?
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-300">
              Choose English or French and we’ll prepare a CEFR assessment for you.
            </p>
          </div>
          {!hasActiveSession && <Link
            to="/candidat/begin-lang-test"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-red-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950 sm:w-auto"
          >
            Start a test
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>}
        </div>
      </section>

      <section aria-labelledby="recent-tests-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-500">Your activity</p>
            <h2 id="recent-tests-title" className="mt-1 font-heading text-xl font-semibold text-gray-950">
              Recent CEFR sessions
            </h2>
          </div>
          {!isLoading && (
            <span className="text-sm text-gray-500">
              {recentSessions.length} {recentSessions.length === 1 ? "session" : "sessions"}
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="rounded-lg border border-gray-200 bg-white px-5 py-10 text-center text-sm text-gray-500">
            Loading your sessions...
          </div>
        ) : recentSessions.length > 0 ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {recentSessions.map((session) => (
              <Card className="rounded-lg border border-gray-200 shadow-none" key={session.id}>
                <CardHeader className="flex-row items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-gray-100 text-gray-700">
                      <Languages aria-hidden="true" className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <CardTitle>
                        {session.language === "EN" ? "English" : session.language === "FR" ? "French" : "Language"} CEFR
                      </CardTitle>
                      <p className="mt-1 truncate text-sm text-gray-500">
                        {session.config?.description ?? `Configuration v${session.config?.version ?? "-"}`}
                      </p>
                    </div>
                  </div>
                  <SessionStatusBadge status={session.status} />
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-medium uppercase text-gray-500">Level</p>
                    <p className="mt-1 font-heading text-xl font-semibold text-gray-950">
                      {session.CECRL_LEVEL ?? "--"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase text-gray-500">Score</p>
                    <p className="mt-1 font-heading text-xl font-semibold tabular-nums text-gray-950">
                      {session.CECRL_Score === null ? "--" : `${Math.round(session.CECRL_Score)}%`}
                    </p>
                  </div>
                  <div className="col-span-2 flex items-center gap-2 text-sm text-gray-500 sm:col-span-1 sm:justify-end">
                    {session.completed ? <BookOpenCheck aria-hidden="true" className="size-4" /> : <Clock3 aria-hidden="true" className="size-4" />}
                    <time dateTime={session.createdAt}>{formatDate(session.createdAt)}</time>
                  </div>
                </CardContent>
                {session.status === "IN_PROGRESS" && !session.completed && (
                  <CardFooter className="justify-end border-gray-100 bg-white">
                    <Link
                      to={`/candidat/lang-test-session/${session.id}`}
                      className="inline-flex min-h-9 items-center justify-center rounded-md bg-gray-950 px-3 text-sm font-medium text-white transition-colors hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
                    >
                      Continue assessment
                    </Link>
                  </CardFooter>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-gray-300 bg-white px-5 py-10 text-center">
            <Languages aria-hidden="true" className="mx-auto size-8 text-gray-400" />
            <p className="mt-3 font-medium text-gray-900">No language sessions yet</p>
            <p className="mt-1 text-sm text-gray-500">Your completed and in-progress CEFR tests will appear here.</p>
          </div>
        )}
      </section>
    </main>
  );
}
