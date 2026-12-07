import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  BookOpenCheck,
  Clock3,
  LoaderCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/reusable/ui/Button";
import QcmExerciceComponent from "@/components/reusable/QcmExerciceComponent";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import type {
  CandidateTestSession,
  SessionQuestionForTest,
} from "@/entities/Session";
import { testSessionService } from "@/services/testSessionService";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatRemaining(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`
    : `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function getLanguageName(language: CandidateTestSession["language"]) {
  if (language === "EN") return "English";
  if (language === "FR") return "French";
  return "Language assessment";
}

export default function TakeLangTest() {
  const { sessionId: rawSessionId } = useParams();
  const navigate = useNavigate();
  const sessionId = Number(rawSessionId);
  const [session, setSession] = useState<CandidateTestSession | null>(null);
  const [questions, setQuestions] = useState<SessionQuestionForTest[]>([]);
  const [answers, setAnswers] = useState<Record<number, number[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  const [isAbandoning, setIsAbandoning] = useState(false);
  const [showQuitModal, setShowQuitModal] = useState(false);
  const [showExpiredModal, setShowExpiredModal] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const expiryHandled = useRef(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const fetchSession = async () => {
      setIsLoading(true);
      setLoadError(null);

      if (!Number.isSafeInteger(sessionId) || sessionId < 1) {
        setLoadError("This assessment session is invalid.");
        setIsLoading(false);
        return;
      }

      try {
        const [sessions, sessionQuestions] = await Promise.all([
          testSessionService.getTestsByCandidat(),
          testSessionService.getSessionQuestions(sessionId),
        ]);
        const currentSession = sessions.find((item) => item.id === sessionId);

        if (!currentSession || currentSession.testCategory !== "CECRL") {
          throw new Error("This CEFR session could not be found.");
        }
        if (currentSession.completed || currentSession.status !== "IN_PROGRESS") {
          throw new Error("This assessment is no longer active.");
        }
        if (sessionQuestions.length === 0) {
          throw new Error("No questions are available for this session.");
        }

        if (active) {
          setSession(currentSession);
          setQuestions(sessionQuestions);
          setAnswers(Object.fromEntries(
            sessionQuestions
              .filter((item) => item.question.questionType === "QCM")
              .map((item) => [item.question.id, item.selectedOptionIds ?? []]),
          ));
        }
      } catch (error: unknown) {
        if (active) {
          setLoadError(error instanceof Error ? error.message : "Unable to load this assessment.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void fetchSession();
    return () => {
      active = false;
    };
  }, [sessionId]);

  useEffect(() => {
    if (!session) return;

    const payload = questions.map((item) => ({
      questionId: item.question.id,
      selectedOptionsIds: answers[item.question.id] ?? [],
    }));

    const timeoutId = window.setTimeout(() => {
      if (payload.length > 0) {
        void testSessionService.saveSessionProgress(session.id, payload).catch((error) => {
          toast.error(error instanceof Error ? error.message : "Unable to save progress.");
        });
      }
    }, 600);

    return () => window.clearTimeout(timeoutId);
  }, [answers, questions, session]);

  useEffect(() => {
    if (!session?.expiresAt) {
      setRemainingSeconds(null);
      return;
    }

    const handleExpiry = async () => {
      if (expiryHandled.current) return;
      expiryHandled.current = true;
      setShowExpiredModal(true);

      const payload = questions.map((item) => ({
        questionId: item.question.id,
        selectedOptionsIds: answers[item.question.id] ?? [],
      }));

      try {
        await testSessionService.saveSessionProgress(session.id, payload);
        await testSessionService.getSessionStatus(session.id);

        const answeredAll = payload.every((answer) => answer.selectedOptionsIds.length > 0);
        if (answeredAll) {
          const result = await testSessionService.submitTest(session.id, payload);
          toast.success("Time expired. Your completed assessment was submitted.");
          window.setTimeout(() => navigate("/candidat/lang-test", {
            replace: true,
            state: { submittedSessionId: result.sessionId },
          }), 1200);
        } else {
          window.setTimeout(() => navigate("/candidat/lang-test", { replace: true }), 1800);
        }
      } catch (error: unknown) {
        toast.error(error instanceof Error ? error.message : "Unable to finalize the expired assessment.");
        window.setTimeout(() => navigate("/candidat/lang-test", { replace: true }), 1800);
      }
    };

    const updateCountdown = () => {
      const milliseconds = new Date(session.expiresAt as string).getTime() - Date.now();
      const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
      setRemainingSeconds(seconds);
      if (seconds === 0) void handleExpiry();
    };

    updateCountdown();
    const intervalId = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(intervalId);
  }, [answers, navigate, questions, session]);

  useEffect(() => {
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, []);

  const handleAbandon = async () => {
    if (!session || isAbandoning) return;

    setIsAbandoning(true);
    try {
      const payload = questions.map((item) => ({
        questionId: item.question.id,
        selectedOptionsIds: answers[item.question.id] ?? [],
      }));
      await testSessionService.abandonSession(session.id, payload);
      setShowQuitModal(false);
      toast.success("Assessment ended.");
      navigate("/candidat/lang-test", { replace: true });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Unable to end the assessment.");
    } finally {
      setIsAbandoning(false);
    }
  };

  const qcmQuestions = questions.filter((item) => item.question.questionType === "QCM");
  const answeredCount = qcmQuestions.filter(
    (item) => (answers[item.question.id]?.length ?? 0) > 0,
  ).length;
  const unansweredCount = questions.length - answeredCount;
  const progress = questions.length ? Math.round((answeredCount / questions.length) * 100) : 0;

  const handleOptionChange = (questionId: number, optionId: number, selected: boolean) => {
    setAnswers((currentAnswers) => {
      const currentSelection = currentAnswers[questionId] ?? [];
      const nextSelection = selected
        ? [...new Set([...currentSelection, optionId])].sort((a, b) => a - b)
        : currentSelection.filter((selectedId) => selectedId !== optionId);

      return { ...currentAnswers, [questionId]: nextSelection };
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !session) return;

    setShowValidation(true);
    if (answeredCount !== questions.length) {
      const firstUnanswered = questions.find(
        (item) => item.question.questionType !== "QCM" || !answers[item.question.id]?.length,
      );
      toast.error("Answer every question before submitting.");
      if (firstUnanswered) {
        document.getElementById(`question-${firstUnanswered.question.id}`)?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = questions.map((item) => ({
        questionId: item.question.id,
        selectedOptionsIds: answers[item.question.id] ?? [],
      }));
      const result = await testSessionService.submitTest(session.id, payload);
      toast.success("Assessment submitted successfully.");
      navigate("/candidat/lang-test", {
        replace: true,
        state: { submittedSessionId: result.sessionId },
      });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Unable to submit your assessment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <main className="mx-auto flex min-h-96 max-w-5xl items-center justify-center px-4 py-12">
        <p className="flex items-center gap-2 text-sm text-gray-600">
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          Loading your assessment...
        </p>
      </main>
    );
  }

  if (loadError || !session) {
    return (
      <main className="mx-auto w-full max-w-3xl space-y-5 px-4 py-8 sm:px-6">
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-5 text-amber-950">
          <div className="flex items-start gap-3">
            <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <p className="text-sm leading-6">{loadError ?? "Session details are unavailable."}</p>
          </div>
        </div>
        <Link
          to="/candidat/lang-test"
          className="inline-flex min-h-10 items-center gap-2 rounded-md text-sm font-medium text-gray-700 hover:text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to language tests
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {showQuitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/45 p-4" role="presentation">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="quit-assessment-title"
            className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-5 shadow-xl"
          >
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-red-50 text-red-700">
                <AlertCircle aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 id="quit-assessment-title" className="font-heading text-lg font-semibold text-gray-950">
                  Quit this assessment?
                </h2>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Your current answers will be saved, but this session will be marked as abandoned.
                </p>
              </div>
            </div>
            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => setShowQuitModal(false)} disabled={isAbandoning}>
                Keep answering
              </Button>
              <Button type="button" onClick={() => void handleAbandon()} disabled={isAbandoning} className="bg-red-700 text-white hover:bg-red-600">
                {isAbandoning ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : null}
                {isAbandoning ? "Ending..." : "Quit and end"}
              </Button>
            </div>
          </section>
        </div>
      )}

      {showExpiredModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/55 p-4" role="presentation">
          <section role="alertdialog" aria-modal="true" aria-labelledby="expired-title" className="w-full max-w-md rounded-lg border border-red-200 bg-white p-5 shadow-xl">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-red-50 text-red-700">
                <Clock3 aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 id="expired-title" className="font-heading text-lg font-semibold text-gray-950">Time expired</h2>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Your answers are being saved and the session is being finalized.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      <div className="space-y-6 pb-32">
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowQuitModal(true)}
          disabled={isAbandoning}
          className="h-10 gap-2 px-4"
        >
          {isAbandoning ? (
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          ) : (
            <ArrowLeft aria-hidden="true" className="size-4" />
          )}
          {isAbandoning ? "Ending assessment..." : "Quit assessment"}
        </Button>

        <header className="border-b border-gray-200 pb-5">
          <p className="text-xs font-semibold uppercase text-red-700">CEFR assessment</p>
          <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-heading text-2xl font-semibold text-gray-950 sm:text-3xl">
                {getLanguageName(session.language)} test
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                {session.config?.description ?? `Configuration v${session.config?.version ?? "-"}`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {remainingSeconds !== null && (
                <span
                  className={`inline-flex h-10 items-center gap-2 rounded-md border px-3 font-heading text-sm font-semibold tabular-nums ${remainingSeconds <= 300 ? "border-red-200 bg-red-50 text-red-800" : "border-gray-200 bg-gray-50 text-gray-950"}`}
                  role="timer"
                  aria-live="polite"
                >
                  <Clock3 aria-hidden="true" className="size-4" />
                  {formatRemaining(remainingSeconds)} remaining
                </span>
              )}
              <p className="inline-flex items-center gap-2 text-sm text-gray-500">
                Session #{session.id} · {formatDate(session.createdAt)}
              </p>
            </div>
          </div>
        </header>

        <Card className="rounded-lg border border-gray-200 shadow-none">
          <CardContent className="space-y-3 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <p className="font-medium text-gray-900">
                <BookOpenCheck aria-hidden="true" className="mr-2 inline size-4 text-gray-500" />
                {answeredCount} of {questions.length} answered
              </p>
              <p className="text-gray-500">
                {unansweredCount} {unansweredCount === 1 ? "question" : "questions"} remaining
              </p>
            </div>
            <div
              aria-label="Assessment progress"
              aria-valuemax={questions.length}
              aria-valuemin={0}
              aria-valuenow={answeredCount}
              className="h-2 overflow-hidden rounded-full bg-gray-100"
              role="progressbar"
            >
              <div className="h-full rounded-full bg-red-700 transition-[width]" style={{ width: `${progress}%` }} />
            </div>
          </CardContent>
        </Card>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {questions.map((item, index) => item.question.questionType === "QCM" ? (
            <QcmExerciceComponent
              key={item.id}
              item={item}
              questionNumber={index + 1}
              totalQuestions={questions.length}
              selectedOptionIds={answers[item.question.id] ?? []}
              onSelectionChange={(optionId, selected) =>
                handleOptionChange(item.question.id, optionId, selected)
              }
              disabled={isSubmitting}
              unanswered={showValidation && !answers[item.question.id]?.length}
            />
          ) : (
            <Card className="rounded-lg border border-amber-200 shadow-none" key={item.id}>
              <CardContent className="flex items-center gap-3 pt-4 text-sm text-amber-900">
                <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
                Question {index + 1} uses the unsupported type “{item.question.questionType}”.
              </CardContent>
            </Card>
          ))}

          <div className="sticky bottom-0 z-10 -mx-4 border-t border-gray-200 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-600" aria-live="polite">
                {unansweredCount === 0
                  ? "All questions answered. Ready to submit."
                  : `${unansweredCount} ${unansweredCount === 1 ? "answer" : "answers"} still needed.`}
              </p>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-11 w-full gap-2 bg-red-700 px-5 text-white hover:bg-red-600 sm:w-auto"
              >
                {isSubmitting
                  ? <LoaderCircle aria-hidden="true" className="animate-spin" />
                  : <BookOpenCheck aria-hidden="true" />}
                {isSubmitting ? "Submitting..." : "Submit assessment"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}