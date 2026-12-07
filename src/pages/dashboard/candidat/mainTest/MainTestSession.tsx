import { useEffect, useState, type ChangeEvent } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, LoaderCircle, Save } from "lucide-react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { Button } from "@/components/reusable/ui/Button";
import MainTestMediaQuestion from "@/components/reusable/MainTestMediaQuestion";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type {
  CandidateTestSession,
  MainTestMediaQuestion as MainTestMediaQuestionData,
  MainTestSessionQuestion,
  ValidatedMediaRecording,
} from "@/entities/Session";
import { testSessionService } from "@/services/testSessionService";

type DraftAnswer = { selectedOptionIds: number[]; textAnswer: string };
type SessionNavigationState = { cameraDeviceId?: string; microphoneDeviceId?: string };

function isAnswered(question: MainTestSessionQuestion, answer: DraftAnswer | undefined) {
  if (!answer) return false;
  if (question.questionType === "QCM") return answer.selectedOptionIds.length > 0;
  const text = answer.textAnswer.trim();
  if (!text) return false;
  if (question.questionType !== "WRITING") return true;
  const words = text.split(/\s+/).length;
  return (question.minLength === null || words >= question.minLength)
    && (question.maxLength === null || words <= question.maxLength);
}

function wordCount(value: string) {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

export default function MainTestSession() {
  const { sessionId: rawSessionId } = useParams();
  const sessionId = Number(rawSessionId);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigationState = location.state as SessionNavigationState | null;
  const [session, setSession] = useState<CandidateTestSession | null>(null);
  const [questions, setQuestions] = useState<MainTestSessionQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, DraftAnswer>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isAbandoning, setIsAbandoning] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [step, setStep] = useState<"questions" | "media">(searchParams.get("step") === "media" ? "media" : "questions");
  const requestedStep = searchParams.get("step");

  useEffect(() => {
    let active = true;
    const loadSession = async () => {
      if (!Number.isSafeInteger(sessionId) || sessionId < 1) {
        setLoadError("This assessment session is invalid.");
        setIsLoading(false);
        return;
      }
      if (
        requestedStep === "media"
        && window.sessionStorage.getItem(`main-test-device-check:${sessionId}`) !== "complete"
      ) {
        navigate(`/candidat/main-test/device-check/${sessionId}`, { replace: true });
        return;
      }
      try {
        const [sessions, result] = await Promise.all([
          testSessionService.getTestsByCandidat(),
          testSessionService.getMainTestSessionQuestions(sessionId),
        ]);
        const currentSession = sessions.find((candidate) => candidate.id === sessionId);
        if (!currentSession || currentSession.testCategory !== "MAIN_TEST") {
          throw new Error("This main assessment session could not be found.");
        }
        if (currentSession.status === "COMPLETED" || currentSession.completed) {
          if (!active) return;
          setSession(currentSession);
          setQuestions(result.questions);
          setIsCompleted(true);
          return;
        }
        if (currentSession.status !== "IN_PROGRESS") {
          throw new Error("This assessment is no longer active.");
        }
        if (result.questions.length === 0) throw new Error("No questions are available for this session.");
        if (!active) return;
        setSession(currentSession);
        setQuestions(result.questions);
        setAnswers(Object.fromEntries(result.questions.map((question) => [question.id, {
          selectedOptionIds: question.selectedOptionIds ?? [],
          textAnswer: question.textAnswer ?? "",
        }])));
      } catch (error: unknown) {
        if (active) setLoadError(error instanceof Error ? error.message : "Unable to load this assessment.");
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void loadSession();
    return () => { active = false; };
  }, [navigate, requestedStep, sessionId]);

  const mediaItems = questions.filter((question) => question.questionType === "MEDIA");
  const hasPendingTranscription = mediaItems.some((question) =>
    question.transcriptionStatus === "PENDING" || question.transcriptionStatus === "PROCESSING",
  );

  useEffect(() => {
    if (!hasPendingTranscription) return;
    const intervalId = window.setInterval(() => {
      void testSessionService.getMainTestSessionQuestions(sessionId)
        .then((result) => setQuestions(result.questions))
        .catch(() => undefined);
    }, 3000);
    return () => window.clearInterval(intervalId);
  }, [hasPendingTranscription, sessionId]);

  const questionItems = questions.filter((question) => question.questionType !== "MEDIA");
  const unansweredItems = questionItems.filter((question) => !isAnswered(question, answers[question.id]));

  useEffect(() => {
    if (!session || questionItems.length === 0) return;
    const payload = questionItems.map((question) => ({
      questionId: question.id,
      selectedOptionsIds: answers[question.id]?.selectedOptionIds ?? [],
      textAnswer: answers[question.id]?.textAnswer ?? "",
    }));
    const timeoutId = window.setTimeout(() => {
      void testSessionService.saveSessionProgress(session.id, payload).catch((error: unknown) => {
        toast.error(error instanceof Error ? error.message : "Unable to save answer progress.");
      });
    }, 600);
    return () => window.clearTimeout(timeoutId);
  }, [answers, questionItems, session]);

  const saveDrafts = async () => {
    if (!session) return;
    setIsSaving(true);
    try {
      await testSessionService.saveSessionProgress(session.id, questionItems.map((question) => ({
        questionId: question.id,
        selectedOptionsIds: answers[question.id]?.selectedOptionIds ?? [],
        textAnswer: answers[question.id]?.textAnswer ?? "",
      })));
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Unable to save answers.");
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  const updateTextAnswer = (questionId: number, event: ChangeEvent<HTMLTextAreaElement>) => {
    const textAnswer = event.currentTarget.value;
    setAnswers((current) => ({
      ...current,
      [questionId]: { selectedOptionIds: current[questionId]?.selectedOptionIds ?? [], textAnswer },
    }));
  };

  const updateOption = (questionId: number, optionId: number, selected: boolean) => {
    setAnswers((current) => {
      const selectedOptionIds = current[questionId]?.selectedOptionIds ?? [];
      return {
        ...current,
        [questionId]: {
          textAnswer: current[questionId]?.textAnswer ?? "",
          selectedOptionIds: selected
            ? [...new Set([...selectedOptionIds, optionId])]
            : selectedOptionIds.filter((id) => id !== optionId),
        },
      };
    });
  };

  const continueToDeviceCheck = async () => {
    if (unansweredItems.length) {
      document.getElementById(`question-${unansweredItems[0].id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      toast.error("Answer all questions before continuing.");
      return;
    }
    try {
      await saveDrafts();
      navigate(`/candidat/main-test/device-check/${sessionId}`);
    } catch {
      return;
    }
  };

  const uploadRecording = async (sessionQuestionId: number, recording: ValidatedMediaRecording | null) => {
    if (!recording) return;
    await testSessionService.uploadMainTestQuestionMedia(
      sessionId,
      sessionQuestionId,
      recording.blob,
      recording.mode,
      recording.durationMs / 1000,
    );
    setQuestions((current) => current.map((question) => question.sessionQuestionId === sessionQuestionId
      ? { ...question, hasRecording: true, mediaType: recording.mode, mediaDuration: recording.durationMs / 1000, transcriptionStatus: "PENDING" }
      : question));
  };

  const finishAssessment = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await testSessionService.completeMainTestSession(sessionId);
      toast.success("Main assessment submitted successfully.");
      setIsCompleted(true);
      setSession((current) => current ? { ...current, completed: true, status: "COMPLETED" } : current);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Unable to submit the main assessment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const abandonAssessment = async () => {
    if (!session || isAbandoning) return;
    setIsAbandoning(true);
    try {
      const currentAnswers = questionItems.map((question) => ({
        questionId: question.id,
        selectedOptionsIds: answers[question.id]?.selectedOptionIds ?? [],
        textAnswer: answers[question.id]?.textAnswer ?? "",
      }));
      await testSessionService.abandonSession(session.id, currentAnswers);
      toast.success("Assessment ended.");
      navigate("/candidat/begin-main-test", { replace: true });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Unable to leave the assessment.");
    } finally {
      setIsAbandoning(false);
    }
  };

  if (isLoading) {
    return <main className="mx-auto flex min-h-96 max-w-5xl items-center justify-center px-4 py-12"><LoaderCircle aria-label="Loading assessment" className="size-5 animate-spin text-gray-600" /></main>;
  }

  if (loadError || !session) {
    return (
      <main className="mx-auto w-full max-w-3xl space-y-5 px-4 py-8 sm:px-6">
        <p className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950" role="alert">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {loadError ?? "Session details are unavailable."}
        </p>
        <Button type="button" variant="outline" onClick={() => navigate("/candidat/begin-main-test")}>
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to main assessment
        </Button>
      </main>
    );
  }

  if (isCompleted) {
    return (
      <main className="mx-auto w-full max-w-3xl space-y-5 px-4 py-12 sm:px-6">
        <div className="flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
          <CheckCircle2 aria-hidden="true" className="size-6" />
        </div>
        <p className="text-xs font-semibold uppercase text-emerald-800">Main assessment submitted</p>
        <h1 className="font-heading text-2xl font-semibold text-gray-950">Your session is complete</h1>
        <p className="text-sm leading-6 text-gray-600">Your answers and recorded response have been saved.</p>
        <Button type="button" onClick={() => navigate("/candidat/profile", { replace: true })}>
          Return to profile <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="flex flex-col gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase text-red-700">Main assessment · Session #{session.id}</p>
          <h1 className="mt-1 font-heading text-2xl font-semibold text-gray-950 sm:text-3xl">
            {step === "questions" ? "Step 1 · Questions" : "Step 2 · Recorded responses"}
          </h1>
        </div>
        <nav className="flex items-center gap-2 text-sm" aria-label="Assessment steps">
          <span className={`rounded-full px-3 py-1 ${step === "questions" ? "bg-gray-950 text-white" : "bg-gray-100 text-gray-600"}`}>1 Questions</span>
          <span className={`rounded-full px-3 py-1 ${step === "media" ? "bg-gray-950 text-white" : "bg-gray-100 text-gray-600"}`}>2 Recording</span>
        </nav>
      </header>

      {step === "questions" ? (
        <section className="space-y-5">
          {questionItems.map((question, index) => {
            const answer = answers[question.id] ?? { selectedOptionIds: [], textAnswer: "" };
            const answered = isAnswered(question, answer);
            return (
              <Card id={`question-${question.id}`} key={question.sessionQuestionId} className="scroll-mt-24 rounded-lg border border-gray-200 bg-white shadow-none">
                <CardHeader className="border-b border-gray-100">
                  <CardTitle className="text-sm font-semibold text-gray-500">Question {index + 1} of {questionItems.length}</CardTitle>
                  <p className="text-base font-medium leading-7 text-gray-950">{question.text}</p>
                </CardHeader>
                <CardContent className="space-y-3 pt-4">
                  {question.questionType === "QCM" ? (
                    <fieldset className="grid gap-2 sm:grid-cols-2">
                      <legend className="mb-2 text-xs font-semibold uppercase text-gray-500">Choose an answer</legend>
                      {question.options.map((option) => (
                        <label key={option.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-gray-200 px-3 py-2 hover:bg-gray-50">
                          <Checkbox checked={answer.selectedOptionIds.includes(option.id)} onCheckedChange={(checked) => updateOption(question.id, option.id, checked === true)} />
                          <span className="text-sm text-gray-900">{option.text}</span>
                        </label>
                      ))}
                    </fieldset>
                  ) : (
                    <div className="space-y-2">
                      <label htmlFor={`answer-${question.id}`} className="text-sm font-medium text-gray-900">
                        {question.questionType === "WRITING" ? "Written response" : "Short response"}
                      </label>
                      <textarea
                        id={`answer-${question.id}`}
                        value={answer.textAnswer}
                        onChange={(event) => updateTextAnswer(question.id, event)}
                        rows={question.questionType === "WRITING" ? 8 : 4}
                        className="w-full resize-y rounded-md border border-gray-300 bg-white px-3 py-2 text-sm leading-6 text-gray-900 outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                      />
                      {question.questionType === "WRITING" && (
                        <p className="text-xs text-gray-500">
                          {wordCount(answer.textAnswer)} words{question.minLength !== null && ` · minimum ${question.minLength}`}{question.maxLength !== null && ` · maximum ${question.maxLength}`}
                        </p>
                      )}
                    </div>
                  )}
                  {!answered && <p className="text-xs text-amber-800" role="status">Answer this question to continue.</p>}
                </CardContent>
              </Card>
            );
          })}
          <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:justify-between">
            <Button type="button" variant="outline" disabled={isAbandoning} onClick={() => void abandonAssessment()}>
              {isAbandoning
                ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                : <ArrowLeft aria-hidden="true" className="size-4" />}
              {isAbandoning ? "Leaving assessment..." : "Leave assessment"}
            </Button>
            <Button type="button" disabled={isSaving} onClick={() => void continueToDeviceCheck()} className="gap-2">
              {isSaving ? <Save aria-hidden="true" className="size-4 animate-pulse" /> : <ArrowRight aria-hidden="true" className="size-4" />}
              {isSaving ? "Saving answers..." : "Continue to device check"}
            </Button>
          </div>
        </section>
      ) : (
        <section className="space-y-5">
          {mediaItems.length === 0 ? (
            <p className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950" role="alert">
              This session has no recorded-response question. It cannot be submitted; contact the administrator to configure a MEDIA question and start a new session.
            </p>
          ) : mediaItems.map((question, index) => {
            const mediaQuestion: MainTestMediaQuestionData = {
              ...question,
              questionType: "MEDIA",
              recordingConfig: question.recordingConfig ?? { mode: "AUDIO", minDurationSeconds: 10, maxDurationSeconds: 120 },
            };
            return (
              <MainTestMediaQuestion
                key={question.sessionQuestionId}
                question={mediaQuestion}
                sessionId={sessionId}
                questionNumber={index + 1}
                totalQuestions={mediaItems.length}
                cameraDeviceId={navigationState?.cameraDeviceId}
                microphoneDeviceId={navigationState?.microphoneDeviceId}
                onRecordingChange={uploadRecording}
              />
            );
          })}
          <div className="flex flex-col-reverse justify-between gap-3 border-t border-gray-200 pt-4 sm:flex-row">
            <Button type="button" variant="outline" onClick={() => setStep("questions")}>
              <ArrowLeft aria-hidden="true" className="size-4" /> Back to questions
            </Button>
            <Button type="button" variant="outline" disabled={isAbandoning} onClick={() => void abandonAssessment()}>
              {isAbandoning
                ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                : <ArrowLeft aria-hidden="true" className="size-4" />}
              {isAbandoning ? "Leaving assessment..." : "Leave assessment"}
            </Button>
            <Button
              type="button"
              disabled={isSubmitting || mediaItems.length === 0 || mediaItems.some((question) => !question.hasRecording)}
              onClick={() => void finishAssessment()}
            >
              {isSubmitting ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <ArrowRight aria-hidden="true" className="size-4" />}
              {isSubmitting ? "Submitting..." : mediaItems.length === 0 ? "Recording unavailable" : "Submit assessment"}
            </Button>
          </div>
        </section>
      )}
    </main>
  );
}