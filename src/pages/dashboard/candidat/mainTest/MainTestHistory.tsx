import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  LoaderCircle,
  Mic,
  RefreshCw,
  Video,
} from "lucide-react";
import { Button } from "@/components/reusable/ui/Button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import MainTestMediaPlayer from "@/components/reusable/MainTestMediaPlayer";
import type {
  CandidateTestSession,
  MainTestSessionQuestion,
  SessionStatus,
} from "@/entities/Session";
import { testSessionService } from "@/services/testSessionService";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatTime(value: number) {
  const seconds = Math.max(0, Math.round(value));
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

function SessionStatusBadge({ status }: { status: SessionStatus }) {
  const styles: Record<SessionStatus, { label: string; badge: string; dot: string }> = {
    IN_PROGRESS: { label: "In progress", badge: "bg-amber-50 text-amber-800", dot: "bg-amber-500" },
    COMPLETED: { label: "Submitted", badge: "bg-emerald-50 text-emerald-800", dot: "bg-emerald-600" },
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

function AnswerValue({ question }: { question: MainTestSessionQuestion }) {
  if (question.questionType === "MEDIA") {
    return null;
  }

  if (question.questionType === "QCM") {
    const selected = question.options
      .filter((option) => question.selectedOptionIds.includes(option.id))
      .map((option) => option.text);
    return (
      <p className="mt-2 text-sm leading-6 text-gray-800">
        {selected.length ? selected.join(" · ") : "No answer saved"}
      </p>
    );
  }

  return (
    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-800">
      {question.textAnswer?.trim() || "No answer saved"}
    </p>
  );
}

export default function MainTestHistory() {
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const numericSessionId = Number(sessionId);
  const [sessions, setSessions] = useState<CandidateTestSession[]>([]);
  const [questions, setQuestions] = useState<MainTestSessionQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryingQuestionIds, setRetryingQuestionIds] = useState<number[]>([]);
  const [transcriptionFailures, setTranscriptionFailures] = useState<Record<number, string>>({});

  useEffect(() => {
    let active = true;

    const load = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const candidateSessions = await testSessionService.getTestsByCandidat();
        if (!active) return;
        setSessions(candidateSessions);

        if (sessionId) {
          if (!Number.isSafeInteger(numericSessionId) || numericSessionId < 1) {
            throw new Error("This assessment session is invalid.");
          }
          const session = candidateSessions.find((item) => item.id === numericSessionId);
          if (!session || session.testCategory !== "MAIN_TEST") {
            throw new Error("This main assessment could not be found.");
          }
          const result = await testSessionService.getMainTestSessionQuestions(numericSessionId);
          if (active) setQuestions(result.questions);
        }
      } catch (error: unknown) {
        if (active) {
          setLoadError(error instanceof Error ? error.message : "Unable to load assessment history.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [numericSessionId, sessionId]);

  const mainSessions = sessions
    .filter((session) => session.testCategory === "MAIN_TEST")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const hasPendingTranscription = questions.some((question) =>
    question.transcriptionStatus === "PENDING" || question.transcriptionStatus === "PROCESSING"
  );

  useEffect(() => {
    if (!sessionId || numericSessionId < 1 || !hasPendingTranscription) return;

    const intervalId = window.setInterval(() => {
      void testSessionService.getMainTestSessionQuestions(numericSessionId)
        .then((result) => setQuestions(result.questions))
        .catch(() => undefined);
    }, 3000);
    return () => window.clearInterval(intervalId);
  }, [hasPendingTranscription, numericSessionId, sessionId]);

  const retryTranscription = async (sessionQuestionId: number) => {
    if (!sessionId) return;
    setTranscriptionFailures((current) => ({ ...current, [sessionQuestionId]: "" }));
    setRetryingQuestionIds((current) => [...new Set([...current, sessionQuestionId])]);
    setQuestions((current) => current.map((question) =>
      question.sessionQuestionId === sessionQuestionId
        ? { ...question, transcriptionStatus: "PROCESSING" }
        : question,
    ));
    try {
      const retryResult = await testSessionService.retryMainTestTranscription(numericSessionId, sessionQuestionId);
      const result = await testSessionService.getMainTestSessionQuestions(numericSessionId);
      setQuestions(result.questions);
      if (retryResult.transcriptionStatus === "COMPLETED") {
        toast.success("Transcription updated.");
      } else if (retryResult.transcriptionStatus === "FAILED") {
        const failureReason = retryResult.failureReason ?? "Transcription retry failed. Please try again.";
        setTranscriptionFailures((current) => ({ ...current, [sessionQuestionId]: failureReason }));
        toast.error(failureReason);
      } else {
        toast.info("Transcription retry started.");
      }
    } catch (error: unknown) {
      const failureReason = error instanceof Error ? error.message : "Unable to retry transcription.";
      setTranscriptionFailures((current) => ({ ...current, [sessionQuestionId]: failureReason }));
      toast.error(failureReason);
      try {
        const result = await testSessionService.getMainTestSessionQuestions(numericSessionId);
        setQuestions(result.questions);
      } catch {
        // Keep the current status visible.
      }
    } finally {
      setRetryingQuestionIds((current) => current.filter((id) => id !== sessionQuestionId));
    }
  };

  const selectedSession = numericSessionId
    ? sessions.find((session) => session.id === numericSessionId && session.testCategory === "MAIN_TEST")
    : null;

  if (sessionId) {
    if (isLoading) {
      return (
        <main className="mx-auto flex min-h-96 max-w-5xl items-center justify-center px-4 py-12">
          <LoaderCircle aria-label="Loading session details" className="size-5 animate-spin text-gray-600" />
        </main>
      );
    }

    if (loadError || !selectedSession) {
      return (
        <main className="mx-auto w-full max-w-3xl space-y-5 px-4 py-8 sm:px-6">
          <p className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
            {loadError ?? "Session details are unavailable."}
          </p>
          <Button type="button" variant="outline" onClick={() => navigate("/candidat/main-test-history")}>
            <ArrowLeft aria-hidden="true" className="size-4" /> Back to history
          </Button>
        </main>
      );
    }

    const mediaQuestions = questions.filter((question) => question.questionType === "MEDIA");
    const writtenQuestions = questions.filter((question) => question.questionType !== "MEDIA");

    return (
      <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-red-700">Main assessment · Session #{selectedSession.id}</p>
            <h1 className="mt-1 font-heading text-2xl font-semibold text-gray-950 sm:text-3xl">
              Assessment details
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SessionStatusBadge status={selectedSession.status} />
            {selectedSession.status === "COMPLETED" && (
              <Link
                to={`/candidat/main-test-evaluation/${selectedSession.id}`}
                className="inline-flex min-h-9 items-center justify-center gap-2 rounded-md bg-gray-950 px-3 text-sm font-medium text-white hover:bg-gray-800"
              >
                View evaluation <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            )}
          </div>
        </header>

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="rounded-lg border border-gray-200 shadow-none">
            <CardContent className="pt-5">
              <p className="text-xs font-semibold uppercase text-gray-500">Language</p>
              <p className="mt-2 font-heading text-lg font-semibold text-gray-950">
                {selectedSession.language === "EN" ? "English" : selectedSession.language === "FR" ? "French" : "--"}
              </p>
            </CardContent>
          </Card>
          <Card className="rounded-lg border border-gray-200 shadow-none">
            <CardContent className="pt-5">
              <p className="text-xs font-semibold uppercase text-gray-500">Submitted</p>
              <p className="mt-2 text-sm font-medium text-gray-950">{formatDate(selectedSession.updatedAt)}</p>
            </CardContent>
          </Card>
          <Card className="rounded-lg border border-gray-200 shadow-none">
            <CardContent className="pt-5">
              <p className="text-xs font-semibold uppercase text-gray-500">Configuration</p>
              <p className="mt-2 text-sm font-medium text-gray-950">
                v{selectedSession.configMain?.version ?? "-"}
              </p>
            </CardContent>
          </Card>
          <Card className="rounded-lg border border-gray-200 shadow-none">
            <CardContent className="pt-5">
              <p className="text-xs font-semibold uppercase text-gray-500">Duration</p>
              <p className="mt-2 text-sm font-medium text-gray-950">
                {selectedSession.configMain?.duration ?? "-"} min
              </p>
            </CardContent>
          </Card>
        </section>

        {writtenQuestions.length > 0 && (
          <section className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase text-gray-500">Written responses</p>
              <h2 className="mt-1 font-heading text-xl font-semibold text-gray-950">Questions and answers</h2>
            </div>
            {writtenQuestions.map((question) => (
              <Card key={question.sessionQuestionId} className="rounded-lg border border-gray-200 shadow-none">
                <CardHeader className="border-b border-gray-100">
                  <CardTitle className="text-sm font-semibold text-gray-500">Question {question.order}</CardTitle>
                  <p className="text-base font-medium leading-7 text-gray-950">{question.text}</p>
                </CardHeader>
                <CardContent>
                  <p className="text-xs font-semibold uppercase text-gray-500">Candidate answer</p>
                  <AnswerValue question={question} />
                </CardContent>
              </Card>
            ))}
          </section>
        )}

        {mediaQuestions.length > 0 && (
          <section className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase text-gray-500">Recorded responses</p>
              <h2 className="mt-1 font-heading text-xl font-semibold text-gray-950">Video and transcription</h2>
            </div>
            {mediaQuestions.map((question) => (
              <Card key={question.sessionQuestionId} className="rounded-lg border border-gray-200 shadow-none">
                <CardHeader className="flex-row items-start justify-between gap-4 border-b border-gray-100">
                  <div>
                    <CardTitle className="text-sm font-semibold text-gray-500">Recorded question {question.order}</CardTitle>
                    <p className="mt-2 text-base font-medium leading-7 text-gray-950">{question.text}</p>
                  </div>
                  {question.mediaType === "VIDEO"
                    ? <Video aria-hidden="true" className="size-5 shrink-0 text-gray-600" />
                    : <Mic aria-hidden="true" className="size-5 shrink-0 text-gray-600" />}
                </CardHeader>
                <CardContent className="space-y-4 pt-5">
                  {question.hasRecording && question.mediaType ? (
                    <>
                      <MainTestMediaPlayer
                        sessionId={selectedSession.id}
                        sessionQuestionId={question.sessionQuestionId}
                        mediaType={question.mediaType}
                      />
                      <div className="grid gap-3 sm:grid-cols-4">
                        <div>
                          <p className="text-xs font-semibold uppercase text-gray-500">Duration</p>
                          <p className="mt-1 text-sm font-medium text-gray-950">
                            {question.mediaDuration !== null ? formatTime(question.mediaDuration) : "--"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase text-gray-500">Type</p>
                          <p className="mt-1 text-sm font-medium text-gray-950">{question.mediaType}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase text-gray-500">Transcription</p>
                          <p className="mt-1 text-sm font-medium text-gray-950">
                            {question.transcriptionStatus?.toLowerCase() ?? "Unavailable"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase text-gray-500">Precision</p>
                          <p className="mt-1 text-sm font-medium text-gray-950">
                            {question.transcriptionPrecision !== null && question.transcriptionPrecision !== undefined
                              ? `${Math.round(question.transcriptionPrecision)}%`
                              : "--"}
                          </p>
                        </div>
                      </div>
                      {question.transcription ? (
                        <div className="rounded-md border border-gray-200 bg-gray-50 p-4">
                          <p className="flex items-center gap-2 text-xs font-semibold uppercase text-gray-500">
                            <FileText aria-hidden="true" className="size-4" /> Transcription
                          </p>
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-800">
                            {question.transcription}
                          </p>
                        </div>
                      ) : (
                        <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
                          Transcription is pending or unavailable.
                        </p>
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        className="h-10 gap-2"
                        disabled={retryingQuestionIds.includes(question.sessionQuestionId)}
                        onClick={() => void retryTranscription(question.sessionQuestionId)}
                      >
                        {retryingQuestionIds.includes(question.sessionQuestionId)
                          ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                          : <RefreshCw aria-hidden="true" className="size-4" />}
                        {retryingQuestionIds.includes(question.sessionQuestionId)
                          ? "Retrying transcription..."
                          : "Retry transcription"}
                      </Button>
                      {transcriptionFailures[question.sessionQuestionId] && (
                        <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm leading-6 text-red-800">
                          {transcriptionFailures[question.sessionQuestionId]}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">
                      No recording is attached to this answer.
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </section>
        )}

        <div className="flex justify-between border-t border-gray-200 pt-5">
          <Button type="button" variant="outline" onClick={() => navigate("/candidat/main-test-history")}>
            <ArrowLeft aria-hidden="true" className="size-4" /> Back
          </Button>
        </div>
      </main>
    );
  }

  const activeSession = mainSessions.find((session) =>
    session.status === "IN_PROGRESS" && !session.completed
  );
  const completedSessions = mainSessions.filter((session) => session.completed);

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="border-b border-gray-200 pb-5">
        <p className="text-xs font-semibold uppercase text-red-700">Assessments</p>
        <h1 className="mt-1 font-heading text-2xl font-semibold text-gray-950 sm:text-3xl">
          Main assessment
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-gray-600">
          Start or continue an assessment, then review your sessions, written answers, recordings, and transcripts.
        </p>
      </header>

      <section aria-label="Start or continue an assessment" className="overflow-hidden rounded-lg bg-gray-950 text-white">
        <div className="grid gap-6 border-l-4 border-red-600 px-5 py-6 sm:px-7 sm:py-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase text-red-300">Next step</p>
            <h2 className="mt-2 font-heading text-xl font-semibold sm:text-2xl">
              {activeSession ? "Continue your main assessment" : "Ready for your main assessment?"}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-300">
              {activeSession
                ? `Resume session #${activeSession.id} and complete your remaining responses.`
                : "Choose a program and language, then check your recording devices."}
            </p>
          </div>
          <Link
            to={activeSession
              ? `/candidat/main-test-session/${activeSession.id}`
              : "/candidat/begin-main-test"}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-red-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950 sm:w-auto"
          >
            {activeSession ? "Continue assessment" : "Begin assessment"}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>

      <section aria-label="Main assessment statistics" className="grid gap-3 sm:grid-cols-3">
        <Card className="rounded-lg border border-gray-200 shadow-none">
          <CardContent className="pt-5">
            <p className="text-xs font-semibold uppercase text-gray-500">Total sessions</p>
            <p className="mt-2 font-heading text-2xl font-semibold text-gray-950">{mainSessions.length}</p>
          </CardContent>
        </Card>
        <Card className="rounded-lg border border-gray-200 shadow-none">
          <CardContent className="pt-5">
            <p className="text-xs font-semibold uppercase text-gray-500">Submitted</p>
            <p className="mt-2 font-heading text-2xl font-semibold text-emerald-700">{completedSessions.length}</p>
          </CardContent>
        </Card>
        <Card className="rounded-lg border border-gray-200 shadow-none">
          <CardContent className="pt-5">
            <p className="text-xs font-semibold uppercase text-gray-500">In progress</p>
            <p className="mt-2 font-heading text-2xl font-semibold text-amber-700">{activeSession ? 1 : 0}</p>
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="main-session-history-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-500">Your activity</p>
            <h2 id="main-session-history-title" className="mt-1 font-heading text-xl font-semibold text-gray-950">
              Submitted sessions
            </h2>
          </div>
          {!isLoading && (
            <span className="text-sm text-gray-500">
              {mainSessions.length} {mainSessions.length === 1 ? "session" : "sessions"}
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="rounded-lg border border-gray-200 bg-white px-5 py-10 text-center text-sm text-gray-500">
            Loading your sessions...
          </div>
        ) : loadError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800" role="alert">
            {loadError}
          </div>
        ) : mainSessions.length > 0 ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {mainSessions.map((session) => (
              <Card className="rounded-lg border border-gray-200 shadow-none" key={session.id}>
                <CardHeader className="flex-row items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-gray-100 text-gray-700">
                      <Video aria-hidden="true" className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <CardTitle>Main assessment #{session.id}</CardTitle>
                      <p className="mt-1 text-sm text-gray-500">
                        {session.language === "EN" ? "English" : session.language === "FR" ? "French" : "Language"}
                        {session.configMain ? ` · Configuration v${session.configMain.version}` : ""}
                      </p>
                    </div>
                  </div>
                  <SessionStatusBadge status={session.status} />
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-medium uppercase text-gray-500">Answers</p>
                    <p className="mt-1 font-heading text-xl font-semibold text-gray-950">
                      {session.completed ? "Submitted" : "--"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase text-gray-500">Duration</p>
                    <p className="mt-1 font-heading text-xl font-semibold text-gray-950">
                      {session.configMain?.duration ? `${session.configMain.duration}m` : "--"}
                    </p>
                  </div>
                  <div className="col-span-2 flex items-center gap-2 text-sm text-gray-500 sm:col-span-1 sm:justify-end">
                    {session.completed ? <CheckCircle2 aria-hidden="true" className="size-4" /> : <Clock3 aria-hidden="true" className="size-4" />}
                    <time dateTime={session.createdAt}>{formatDate(session.createdAt)}</time>
                  </div>
                </CardContent>
                <CardFooter className="flex-wrap justify-end gap-2 border-gray-100 bg-white">
                  {session.status === "COMPLETED" && (
                    <Link
                      to={`/candidat/main-test-evaluation/${session.id}`}
                      className="inline-flex min-h-9 items-center justify-center gap-2 rounded-md bg-gray-950 px-3 text-sm font-medium text-white hover:bg-gray-800"
                    >
                      View evaluation <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  )}
                  {session.status === "IN_PROGRESS" && !session.completed ? (
                    <Link
                      to={`/candidat/main-test-session/${session.id}`}
                      className="inline-flex min-h-9 items-center justify-center gap-2 rounded-md bg-gray-950 px-3 text-sm font-medium text-white hover:bg-gray-800"
                    >
                      Continue assessment <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  ) : (
                    <Link
                      to={`/candidat/main-test-history/${session.id}`}
                      className="inline-flex min-h-9 items-center justify-center gap-2 rounded-md border border-gray-300 px-3 text-sm font-medium text-gray-900 hover:bg-gray-50"
                    >
                      View full details <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-gray-300 bg-white px-5 py-10 text-center">
            <CalendarDays aria-hidden="true" className="mx-auto size-8 text-gray-400" />
            <p className="mt-3 font-medium text-gray-900">No main assessment sessions yet</p>
            <p className="mt-1 text-sm text-gray-500">Submitted and in-progress sessions will appear here.</p>
          </div>
        )}
      </section>
    </main>
  );
}
