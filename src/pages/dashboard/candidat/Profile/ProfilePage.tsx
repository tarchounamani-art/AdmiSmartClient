
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  CircleDashed,
  Languages,
  Mail,
  Phone,
  Sparkles,
  UserRound,
  ClipboardList,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type CandidateProfile = {
  userId: number;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
  };
  educationLevel: string | null;
  CECRL_EN_LEVEL: string | null;
  CECRL_EN_SCORE: number | null;
  CECRL_FR_LEVEL: string | null;
  CECRL_FR_SCORE: number | null;
  AI_SCORE: number | null;
  JURY_SCORE: number | null;
  FINAL_SCORE: number | null;
  CECRL_EN_COMPLETED: boolean;
  CECRL_FR_COMPLETED: boolean;
  MAIN_TEST_COMPLETED: boolean;
  CREATED_AT: string;
  UPDATED_AT: string;
  sessions: {
    id: number;
    testCategory: "CECRL" | "MAIN_TEST";
    language: "EN" | "FR" | "AR" | null;
    completed: boolean;
    score: number | null;
    level: string | null;
    createdAt: string;
  }[];
};

const mockCandidate: CandidateProfile = {
  userId: 24018,
  user: {
    firstName: "Nadia",
    lastName: "Kallel",
    email: "nadia.kallel@example.com",
    phone: "+216 24 555 018",
  },
  educationLevel: "Master's degree",
  CECRL_EN_LEVEL: "B2",
  CECRL_EN_SCORE: 78,
  CECRL_FR_LEVEL: "C1",
  CECRL_FR_SCORE: 88,
  AI_SCORE: 81,
  JURY_SCORE: 85,
  FINAL_SCORE: 83,
  CECRL_EN_COMPLETED: true,
  CECRL_FR_COMPLETED: true,
  MAIN_TEST_COMPLETED: true,
  CREATED_AT: "2025-09-12T09:30:00.000Z",
  UPDATED_AT: "2026-11-18T14:20:00.000Z",
  sessions: [
    {
      id: 501,
      testCategory: "MAIN_TEST",
      language: null,
      completed: true,
      score: 83,
      level: null,
      createdAt: "2026-11-18T13:45:00.000Z",
    },
    {
      id: 498,
      testCategory: "CECRL",
      language: "FR",
      completed: true,
      score: 88,
      level: "C1",
      createdAt: "2026-11-15T10:20:00.000Z",
    },
    {
      id: 492,
      testCategory: "CECRL",
      language: "EN",
      completed: true,
      score: 78,
      level: "B2",
      createdAt: "2026-11-12T09:10:00.000Z",
    },
  ],
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function CompletionStatus({ completed }: { completed: boolean }) {
  const Icon = completed ? CheckCircle2 : CircleDashed;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${completed ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
      <Icon aria-hidden="true" className="size-3.5" />
      {completed ? "Completed" : "Not completed"}
    </span>
  );
}

function ScoreTrack({ score, color }: { score: number | null; color: string }) {
  const value = score === null ? 0 : Math.min(100, Math.max(0, score));

  return (
    <div
      aria-label={score === null ? "No score" : `${score} out of 100`}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={value}
      className="h-2 overflow-hidden rounded-full bg-gray-100"
      role="progressbar"
    >
      <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
    </div>
  );
}

function ResultCard({
  title,
  subtitle,
  level,
  score,
  completed,
  accent,
}: {
  title: string;
  subtitle: string;
  level: string | null;
  score: number | null;
  completed: boolean;
  accent: string;
}) {
  return (
    <Card className="rounded-lg border border-gray-200 shadow-none">
      <CardHeader className="gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle>{title}</CardTitle>
            <CardDescription className="mt-1">{subtitle}</CardDescription>
          </div>
          <CompletionStatus completed={completed} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">CEFR level</p>
            <p className="mt-1 font-heading text-3xl font-semibold text-gray-950">
              {level ?? "--"}
            </p>
          </div>
          <p className="text-right text-sm text-gray-600">
            <span className="block text-2xl font-semibold tabular-nums text-gray-950">
              {score === null ? "--" : score}
            </span>
            Score / 100
          </p>
        </div>
        <div className="mt-4">
          <ScoreTrack score={score} color={accent} />
        </div>
      </CardContent>
    </Card>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 border-b border-gray-100 py-3 last:border-0">
      <dt className="text-xs font-medium uppercase text-gray-500">{label}</dt>
      <dd className="wrap-break-word text-sm font-medium text-gray-900">{value}</dd>
    </div>
  );
}

export default function ProfilePage() {
  const fullName = `${mockCandidate.user.firstName} ${mockCandidate.user.lastName}`;
  const initials = `${mockCandidate.user.firstName[0]}${mockCandidate.user.lastName[0]}`;

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="flex flex-col justify-between gap-3 border-b border-gray-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase text-red-700">Candidate space</p>
          <h1 className="mt-1 font-heading text-2xl font-semibold text-gray-950 sm:text-3xl">
            Profile &amp; progress
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Your account details and assessment results in one place.
          </p>
        </div>
        <p className="text-sm text-gray-500">
          Updated {formatDate(mockCandidate.UPDATED_AT)}
        </p>
      </header>

      <section aria-label="Candidate details" className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Card className="rounded-lg border border-gray-200 shadow-none">
          <CardContent className="flex flex-col gap-5 pt-4 sm:flex-row sm:items-center">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-red-50 font-heading text-xl font-semibold text-red-800 ring-1 ring-red-100">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase text-gray-500">Candidate profile</p>
              <h2 className="mt-1 wrap-break-word font-heading text-2xl font-semibold text-gray-950">
                {fullName}
              </h2>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600">
                <span className="inline-flex min-w-0 items-center gap-2">
                  <Mail aria-hidden="true" className="size-4 shrink-0 text-gray-400" />
                  <span className="break-all">{mockCandidate.user.email}</span>
                </span>
                {mockCandidate.user.phone && (
                  <span className="inline-flex items-center gap-2">
                    <Phone aria-hidden="true" className="size-4 shrink-0 text-gray-400" />
                    {mockCandidate.user.phone}
                  </span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-lg border border-gray-200 shadow-none">
          <CardHeader className="pb-0">
            <CardTitle className="flex items-center gap-2">
              <UserRound aria-hidden="true" className="size-4 text-gray-500" />
              Account details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-x-6 sm:grid-cols-2">
              <Detail label="Candidate ID" value={`#${mockCandidate.userId}`} />
              <Detail label="Education" value={mockCandidate.educationLevel ?? "Not provided"} />
              <Detail label="Member since" value={formatDate(mockCandidate.CREATED_AT)} />
            </dl>
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="language-results-title" className="space-y-3">
        <div className="flex items-center gap-2">
          <Languages aria-hidden="true" className="size-4 text-gray-500" />
          <h2 id="language-results-title" className="font-heading text-lg font-semibold text-gray-950">
            Language assessments
          </h2>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <ResultCard
            title="English"
            subtitle="CEFR assessment"
            level={mockCandidate.CECRL_EN_LEVEL}
            score={mockCandidate.CECRL_EN_SCORE}
            completed={mockCandidate.CECRL_EN_COMPLETED}
            accent="bg-teal-600"
          />
          <ResultCard
            title="French"
            subtitle="CEFR assessment"
            level={mockCandidate.CECRL_FR_LEVEL}
            score={mockCandidate.CECRL_FR_SCORE}
            completed={mockCandidate.CECRL_FR_COMPLETED}
            accent="bg-red-700"
          />
        </div>
      </section>

      <section aria-labelledby="main-test-title" className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles aria-hidden="true" className="size-4 text-gray-500" />
          <h2 id="main-test-title" className="font-heading text-lg font-semibold text-gray-950">
            Main assessment
          </h2>
        </div>
        <Card className="rounded-lg border border-gray-200 shadow-none">
          <CardContent className="grid gap-6 pt-4 lg:grid-cols-[minmax(0,1fr)_2fr] lg:items-center">
            <div className="flex items-center justify-between gap-4 lg:justify-start lg:gap-6">
              <div>
                <p className="text-xs font-medium uppercase text-gray-500">Final score</p>
                <p className="mt-1 font-heading text-4xl font-semibold tabular-nums text-gray-950">
                  {mockCandidate.FINAL_SCORE ?? "--"}
                  <span className="ml-1 text-base font-medium text-gray-500">/ 100</span>
                </p>
              </div>
              <CompletionStatus completed={mockCandidate.MAIN_TEST_COMPLETED} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <ScoreBreakdown label="AI score" score={mockCandidate.AI_SCORE} color="bg-sky-600" />
              <ScoreBreakdown label="Jury score" score={mockCandidate.JURY_SCORE} color="bg-amber-500" />
            </div>
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="assessment-history-title" className="space-y-3">
        <div className="flex items-center gap-2">
          <ClipboardList aria-hidden="true" className="size-4 text-gray-500" />
          <h2 id="assessment-history-title" className="font-heading text-lg font-semibold text-gray-950">
            Assessment history
          </h2>
        </div>
        <Card className="rounded-lg border border-gray-200 shadow-none">
          <div className="divide-y divide-gray-100">
            {mockCandidate.sessions.map((session) => {
              const assessmentName = session.testCategory === "MAIN_TEST"
                ? "Main assessment"
                : `${session.language ?? "Language"} CEFR assessment`;

              return (
                <div className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:px-5" key={session.id}>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">{assessmentName}</p>
                    <p className="mt-1 text-xs text-gray-500">Session #{session.id}</p>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <span>{session.level ?? "Overall score"}</span>
                    <span className="font-semibold tabular-nums text-gray-950">
                      {session.score === null ? "--" : `${session.score}/100`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <CompletionStatus completed={session.completed} />
                    <span className="text-xs text-gray-500">{formatDate(session.createdAt)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </section>

      <section aria-label="Profile timestamps" className="grid gap-3 border-t border-gray-200 pt-4 text-sm text-gray-500 sm:grid-cols-2">
        <p className="inline-flex items-center gap-2">
          <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
          Account created {formatDate(mockCandidate.CREATED_AT)}
        </p>
        <p className="inline-flex items-center gap-2 sm:justify-end">
          <Clock3 aria-hidden="true" className="size-4 shrink-0" />
          Profile updated {formatDate(mockCandidate.UPDATED_AT)}
        </p>
      </section>
    </main>
  );
}

function ScoreBreakdown({ label, score, color }: { label: string; score: number | null; color: string }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-gray-600">{label}</span>
        <span className="font-semibold tabular-nums text-gray-950">
          {score === null ? "--" : `${score}/100`}
        </span>
      </div>
      <ScoreTrack score={score} color={color} />
    </div>
  );
}
