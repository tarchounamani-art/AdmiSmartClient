import { useContext, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CircleHelp,
  LoaderCircle,
  RefreshCw,
  Send,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/reusable/ui/Button";
import MainTestMediaPlayer from "@/components/reusable/MainTestMediaPlayer";
import { Input } from "@/components/ui/input";
import { AuthContext } from "@/context/AuthContext";
import type {
  MainTestEvaluationQuestionResult,
  MainTestEvaluationResult,
  MainTestEvaluationStatus,
} from "@/entities/Session";
import { testSessionService } from "@/services/testSessionService";

const statusPresentation: Record<MainTestEvaluationStatus, { label: string; className: string }> = {
  PENDING: { label: "Pending", className: "border-gray-300 bg-gray-100 text-gray-700" },
  PROCESSING: { label: "Processing", className: "border-sky-200 bg-sky-50 text-sky-800" },
  COMPLETED: { label: "Completed", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  PARTIAL: { label: "Partial", className: "border-amber-200 bg-amber-50 text-amber-900" },
  FAILED: { label: "Failed", className: "border-red-200 bg-red-50 text-red-800" },
};

const juryStatusPresentation: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Pending", className: "border-gray-300 bg-gray-100 text-gray-700" },
  EVALUATED: { label: "Scored", className: "border-sky-200 bg-sky-50 text-sky-800" },
  VALIDATED: { label: "Validated", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
};

function formatScore(score: number | null): string {
  return score === null ? "Not assessed" : `${Number(score.toFixed(1))} / 100`;
}

function formatWeight(weight: number): string {
  return Number(weight.toFixed(2)).toLocaleString();
}

function formatDate(value: string | null): string {
  if (!value) return "Not yet evaluated";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not yet evaluated"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function ScoreBar({ score, label }: { score: number | null; label: string }) {
  const percentage = score === null ? 0 : Math.max(0, Math.min(100, score));
  return (
    <div
      className="h-2 w-full overflow-hidden rounded-sm bg-gray-200"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={score ?? undefined}
      aria-valuetext={score === null ? "Not assessed" : `${percentage} out of 100`}
    >
      <div className="h-full rounded-sm bg-red-700 transition-[width] duration-500" style={{ width: `${percentage}%` }} />
    </div>
  );
}

function FeedbackEvidence({ items }: { items: string[] }) {
  if (items.length === 0) return <p className="mt-2 text-sm text-gray-500">No evidence recorded.</p>;
  return (
    <ul className="mt-2 space-y-1">
      {items.map((item, index) => (
        <li key={`${index}-${item}`} className="border-l-2 border-emerald-600 pl-3 text-sm leading-6 text-gray-700">
          {item}
        </li>
      ))}
    </ul>
  );
}

function QuestionTypeLabel({ questionType }: { questionType: string }) {
  const label: Record<string, string> = {
    QCM: "Multiple choice",
    QROC: "Short response",
    WRITING: "Writing",
    MEDIA: "Recorded response",
  };
  return <span>{label[questionType] ?? questionType}</span>;
}

function QuestionReview({ sessionId, question }: { sessionId: number; question: MainTestEvaluationQuestionResult }) {
  const scoreColor = question.score === null
    ? "text-gray-500"
    : question.score >= 70
      ? "text-emerald-700"
      : question.score < 40
        ? "text-red-700"
        : "text-amber-800";

  return (
    <details className="group border-b border-gray-200 bg-white last:border-b-0">
      <summary className="grid cursor-pointer list-none gap-3 px-4 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:items-center sm:px-5 [&::-webkit-details-marker]:hidden">
        <span className="font-mono text-xs text-gray-500">Q{question.questionOrder ?? "—"}</span>
        <span className="min-w-0">
          <span className="block wrap-break-word text-sm font-semibold text-gray-950">
            {question.questionStatement || "Question details unavailable"}
          </span>
          <span className="mt-1 block text-xs text-gray-500"><QuestionTypeLabel questionType={question.questionType} /></span>
        </span>
        <span className={`text-sm font-semibold tabular-nums sm:text-right ${scoreColor}`}>{formatScore(question.score)}</span>
      </summary>
      <div className="space-y-5 border-t border-gray-100 px-4 py-5 sm:px-5">
        <div className="grid gap-5 lg:grid-cols-2">
          <section>
            <h3 className="text-xs font-semibold uppercase text-gray-500">Candidate answer</h3>
            {question.questionType === "MEDIA" ? (
              <>
                {question.mediaType && (
                  <div className="mt-3">
                    <MainTestMediaPlayer
                      sessionId={sessionId}
                      sessionQuestionId={question.sessionQuestionId}
                      mediaType={question.mediaType}
                    />
                  </div>
                )}
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-gray-800">
                  {question.transcription?.trim() || "No transcription available."}
                </p>
                {question.mediaDuration !== null && (
                  <p className="mt-2 text-xs text-gray-500">
                    {question.mediaType ?? "Recording"} · {Math.round(question.mediaDuration)} sec
                  </p>
                )}
              </>
            ) : (
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-800">
                {question.candidateAnswer?.trim() || "No answer recorded."}
              </p>
            )}
          </section>
          <section>
            <h3 className="text-xs font-semibold uppercase text-gray-500">Question feedback</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-800">
              {question.feedback || "No feedback recorded."}
            </p>
            <div className="mt-4">
              <h4 className="text-xs font-semibold uppercase text-gray-500">Supporting evidence</h4>
              <FeedbackEvidence items={question.evidence ?? []} />
            </div>
          </section>
        </div>

        {question.questionType !== "MEDIA" && (
          <section className="rounded-md border border-gray-200 bg-gray-50 px-4 py-3">
            <h3 className="text-xs font-semibold uppercase text-gray-500">
              {question.questionType === "QCM" ? "Correct answer" : "Expectation"}
            </h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-800">
              {question.referenceAnswer?.trim() || (question.questionType === "QCM" ? "No correct answer recorded." : "No expectation recorded.")}
            </p>
          </section>
        )}

        <section>
          <h3 className="text-xs font-semibold uppercase text-gray-500">Criterion breakdown</h3>
          {question.criterionEvaluations.length > 0 ? (
            <div className="mt-2 divide-y divide-gray-100 border-y border-gray-200">
              {question.criterionEvaluations.map((criterion) => (
                <div key={criterion.criterionId} className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{criterion.criterionName}</p>
                    <p className="mt-1 text-xs text-gray-500">Weight {formatWeight(criterion.weight)}</p>
                    {criterion.feedback && <p className="mt-2 text-sm leading-6 text-gray-700">{criterion.feedback}</p>}
                    <FeedbackEvidence items={criterion.evidence ?? []} />
                  </div>
                  <p className="text-sm font-semibold tabular-nums text-gray-900 sm:text-right">{formatScore(criterion.score)}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-gray-500">No criterion scores are available for this question.</p>
          )}
        </section>
      </div>
    </details>
  );
}

export default function MainTestEvaluationDetail() {
  const { sessionId: sessionIdParam } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const sessionId = Number(sessionIdParam);
  const validSessionId = Number.isSafeInteger(sessionId) && sessionId > 0;
  const [evaluation, setEvaluation] = useState<MainTestEvaluationResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isWorking, setIsWorking] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [juryScore, setJuryScore] = useState("");
  const [juryComment, setJuryComment] = useState("");

  useEffect(() => {
    let active = true;
    if (!validSessionId) {
      setError("This assessment session ID is invalid.");
      setIsLoading(false);
      return () => { active = false; };
    }

    setIsLoading(true);
    setError(null);
    void testSessionService.getMainTestEvaluation(sessionId)
      .then((result) => {
        if (!active) return;
        setEvaluation(result);
        setJuryScore(result.juryScore === null ? "" : String(result.juryScore));
        setJuryComment(result.juryComment ?? "");
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Unable to load evaluation.");
      })
      .finally(() => { if (active) setIsLoading(false); });

    return () => { active = false; };
  }, [loadAttempt, sessionId, validSessionId]);

  useEffect(() => {
    if (!validSessionId || evaluation?.evaluationStatus !== "PROCESSING") return;
    const intervalId = window.setInterval(() => {
      void testSessionService.getMainTestEvaluation(sessionId)
        .then(setEvaluation)
        .catch(() => undefined);
    }, 4000);
    return () => window.clearInterval(intervalId);
  }, [evaluation?.evaluationStatus, sessionId, validSessionId]);

  const runEvaluation = async (retry: boolean) => {
    if (!validSessionId || isWorking) return;
    setIsWorking(true);
    setError(null);
    try {
      const result = retry
        ? await testSessionService.retryMainTestEvaluation(sessionId)
        : await testSessionService.evaluateMainTestSession(sessionId);
      setEvaluation(result);
      try {
        const completeResult = await testSessionService.getMainTestEvaluation(sessionId);
        setEvaluation(completeResult);
        setJuryScore(completeResult.juryScore === null ? "" : String(completeResult.juryScore));
        setJuryComment(completeResult.juryComment ?? "");
      } catch {
        // Keep the result returned by the evaluation request.
      }
    } catch (actionError: unknown) {
      setError(actionError instanceof Error ? actionError.message : "The evaluation request failed.");
    } finally {
      setIsWorking(false);
    }
  };

  const submitJuryAction = async (action: "VALIDATE" | "EVALUATE") => {
    if (!validSessionId || isWorking) return;
    const score = juryScore.trim() === "" ? null : Number(juryScore);
    if (action === "EVALUATE" && (score === null || !Number.isFinite(score) || score < 0 || score > 100)) {
      setError("Enter a human score from 0 to 100.");
      return;
    }

    setIsWorking(true);
    setError(null);
    try {
      const result = await testSessionService.submitMainTestJuryEvaluation(sessionId, action === "VALIDATE"
        ? { action, ...(juryComment.trim() ? { comment: juryComment.trim() } : {}) }
        : { action, score: score!, ...(juryComment.trim() ? { comment: juryComment.trim() } : {}) });
      setEvaluation(result);
      setJuryScore(result.juryScore === null ? "" : String(result.juryScore));
      setJuryComment(result.juryComment ?? "");
    } catch (actionError: unknown) {
      setError(actionError instanceof Error ? actionError.message : "Unable to save the jury action.");
    } finally {
      setIsWorking(false);
    }
  };

  const backPath = user?.role === "ADMIN"
    ? "/admin/main-test-evaluations"
    : user?.role === "JURY"
      ? "/jury/evaluations"
      : "/candidat/main-test-history";
  const status = evaluation?.evaluationStatus ?? "PENDING";
  const statusStyle = statusPresentation[status];
  const juryStatus = evaluation?.juryStatus ?? "PENDING";
  const juryStatusStyle = juryStatusPresentation[juryStatus] ?? {
    label: juryStatus.replaceAll("_", " "),
    className: "border-gray-300 bg-gray-100 text-gray-700",
  };
  const canJuryAct = user?.role === "JURY" || user?.role === "ADMIN";
  const canEvaluate = user?.role === "CANDIDAT" && status === "PENDING";
  const canRetry = user?.role === "CANDIDAT" && (status === "PARTIAL" || status === "FAILED");
  const hasUnsavedJuryComment = juryComment.trim() !== (evaluation?.juryComment ?? "");

  if (isLoading) {
    return (
      <main className="mx-auto flex min-h-96 max-w-6xl items-center justify-center px-4 py-12">
        <LoaderCircle aria-label="Loading MAIN_TEST evaluation" className="size-6 animate-spin text-gray-600" />
      </main>
    );
  }

  if (error && !evaluation) {
    return (
      <main className="mx-auto w-full max-w-3xl space-y-5 px-4 py-8 sm:px-6">
        <div role="alert" className="flex gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle aria-hidden="true" className="size-5 shrink-0" />
          <p>{error}</p>
        </div>
        {validSessionId && (
          <Button type="button" variant="outline" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>
            <RefreshCw aria-hidden="true" /> Retry loading
          </Button>
        )}
        <Button type="button" variant="outline" onClick={() => navigate(backPath)}>
          <ArrowLeft aria-hidden="true" /> Back
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="flex flex-col gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <Link to={backPath} className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-950">
            <ArrowLeft aria-hidden="true" className="size-4" /> Back to reviews
          </Link>
          <p className="mt-4 text-xs font-semibold uppercase text-red-700">MAIN_TEST · Session #{sessionId}</p>
          <h1 className="mt-1 font-heading text-2xl font-semibold text-gray-950 sm:text-3xl">Evaluation detail</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium ${statusStyle.className}`}>
            {status === "PROCESSING" && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
            {statusStyle.label}
          </span>
          {canEvaluate && (
            <Button type="button" onClick={() => void runEvaluation(false)} disabled={isWorking} className="gap-2 rounded-md">
              {isWorking ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <Send aria-hidden="true" />}
              Start evaluation
            </Button>
          )}
          {canRetry && (
            <Button type="button" onClick={() => void runEvaluation(true)} disabled={isWorking} className="gap-2 rounded-md">
              {isWorking ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <RefreshCw aria-hidden="true" />}
              Retry evaluation
            </Button>
          )}
        </div>
      </header>

      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {status === "PENDING" && (
        <div className="flex gap-3 border-l-4 border-gray-400 bg-white px-4 py-4 text-sm text-gray-700">
          <CircleHelp aria-hidden="true" className="size-5 shrink-0 text-gray-500" />
          <p>{canEvaluate ? "Evaluation has not started." : "This evaluation has not been started yet."}</p>
        </div>
      )}
      {status === "PROCESSING" && (
        <div role="status" className="flex gap-3 border-l-4 border-sky-600 bg-sky-50 px-4 py-4 text-sm text-sky-900">
          <LoaderCircle aria-hidden="true" className="size-5 shrink-0 animate-spin" />
          <p>Evaluation is processing. The results will update automatically.</p>
        </div>
      )}
      {status === "PARTIAL" && (
        <div role="status" className="flex gap-3 border-l-4 border-amber-600 bg-amber-50 px-4 py-4 text-sm text-amber-900">
          <CircleHelp aria-hidden="true" className="size-5 shrink-0" />
          <p>Some answers could not be evaluated. Available results are shown below; the candidate can retry the evaluation.</p>
        </div>
      )}
      {status === "FAILED" && (
        <div className="flex gap-3 border-l-4 border-red-700 bg-red-50 px-4 py-4 text-sm text-red-900">
          <AlertCircle aria-hidden="true" className="size-5 shrink-0" />
          <p>The evaluation could not be completed. Failed question details are shown below when available.</p>
        </div>
      )}

      <section aria-labelledby="overview-heading" className="grid gap-5 border-b border-gray-200 pb-7 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)]">
        <h2 id="overview-heading" className="font-heading text-xl font-semibold text-gray-950 sm:col-span-2">Evaluation overview</h2>
        <div className="flex items-end gap-4">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-500">Global score</p>
            <p className="mt-1 font-heading text-5xl font-semibold tabular-nums text-gray-950">
              {evaluation?.globalScore === null || evaluation?.globalScore === undefined ? "—" : Number(evaluation.globalScore.toFixed(1))}
              <span className="ml-2 text-base font-medium text-gray-500">/ 100</span>
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-500">Evaluation date</p>
            <p className="mt-1 text-sm font-medium text-gray-900">{formatDate(evaluation?.evaluatedAt ?? null)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-gray-500">Jury status</p>
            <span className={`mt-1 inline-flex rounded-md border px-2 py-1 text-xs font-semibold ${juryStatusStyle.className}`}>
              {juryStatusStyle.label}
            </span>
            {evaluation?.juryScore !== null && evaluation?.juryScore !== undefined && (
              <p className="mt-1 text-xs text-gray-600">Human score: {formatScore(evaluation.juryScore)}</p>
            )}
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="text-xs font-semibold uppercase text-gray-500">Session</p>
            <p className="mt-1 text-sm font-medium text-gray-900">#{sessionId}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="dimensions-heading" className="space-y-4">
        <header>
          <p className="text-xs font-semibold uppercase text-gray-500">Weighted results</p>
          <h2 id="dimensions-heading" className="mt-1 font-heading text-xl font-semibold text-gray-950">Dimension scores</h2>
        </header>
        {evaluation?.dimensionScores.length ? (
          <div className="divide-y divide-gray-200 border-y border-gray-200 bg-white">
            {evaluation.dimensionScores.map((dimension) => (
              <article key={dimension.dimensionId} className="grid gap-4 px-4 py-5 sm:grid-cols-[minmax(0,1fr)_10rem] sm:px-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-semibold text-gray-950">{dimension.dimensionName}</h3>
                    <span className="text-xs text-gray-500">Weight {formatWeight(dimension.weight)}</span>
                  </div>
                  <div className="mt-3"><ScoreBar score={dimension.score} label={`${dimension.dimensionName} score`} /></div>
                </div>
                <p className="text-lg font-semibold tabular-nums text-gray-950 sm:text-right">{formatScore(dimension.score)}</p>
                {dimension.criterionScores.length > 0 && (
                  <div className="sm:col-span-2">
                    <h4 className="text-xs font-semibold uppercase text-gray-500">Criterion details</h4>
                    <div className="mt-2 divide-y divide-gray-100 border-t border-gray-100">
                      {dimension.criterionScores.map((criterion) => (
                        <div key={criterion.criterionId} className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{criterion.criterionName}</p>
                            <p className="mt-1 text-xs text-gray-500">Weight {formatWeight(criterion.weight)} · {criterion.status.replaceAll("_", " ")}</p>
                            {criterion.feedback && <p className="mt-2 text-sm leading-6 text-gray-700">{criterion.feedback}</p>}
                            <FeedbackEvidence items={criterion.evidence ?? []} />
                          </div>
                          <p className="text-sm font-semibold tabular-nums text-gray-900 sm:text-right">{formatScore(criterion.score)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="border-y border-gray-200 bg-white px-4 py-6 text-sm text-gray-500">Dimension scores are not available yet.</p>
        )}
      </section>

      <section aria-labelledby="questions-heading" className="space-y-4">
        <header>
          <p className="text-xs font-semibold uppercase text-gray-500">Question review</p>
          <h2 id="questions-heading" className="mt-1 font-heading text-xl font-semibold text-gray-950">Question-by-question evaluation</h2>
        </header>
        {evaluation?.questionResults.length ? (
          <div className="overflow-hidden rounded-md border border-gray-200">
            {evaluation.questionResults.map((question) => (
              <QuestionReview key={question.sessionQuestionId} sessionId={sessionId} question={question} />
            ))}
          </div>
        ) : (
          <p className="border-y border-gray-200 bg-white px-4 py-6 text-sm text-gray-500">Question results will appear here when evaluation begins.</p>
        )}
      </section>

      <section aria-labelledby="feedback-heading" className="space-y-4 border-t border-gray-200 pt-6">
        <header>
          <p className="text-xs font-semibold uppercase text-gray-500">Assessment summary</p>
          <h2 id="feedback-heading" className="mt-1 font-heading text-xl font-semibold text-gray-950">General feedback</h2>
        </header>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-emerald-800">Strengths</h3>
            {evaluation?.strengths.length ? (
              <ul className="mt-2 space-y-2">
                {evaluation.strengths.map((item, index) => <li key={`${index}-${item}`} className="border-l-2 border-emerald-600 pl-3 text-sm leading-6 text-gray-700">{item}</li>)}
              </ul>
            ) : <p className="mt-2 text-sm text-gray-500">No strengths recorded.</p>}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-amber-900">Areas for improvement</h3>
            {evaluation?.improvements.length ? (
              <ul className="mt-2 space-y-2">
                {evaluation.improvements.map((item, index) => <li key={`${index}-${item}`} className="border-l-2 border-amber-600 pl-3 text-sm leading-6 text-gray-700">{item}</li>)}
              </ul>
            ) : <p className="mt-2 text-sm text-gray-500">No improvements recorded.</p>}
          </div>
        </div>
      </section>

      {canJuryAct && evaluation && status !== "PENDING" && status !== "PROCESSING" && (
        <section aria-labelledby="jury-heading" className="space-y-4 border-t border-gray-200 pt-6">
          <header>
            <p className="text-xs font-semibold uppercase text-gray-500">Jury review</p>
            <h2 id="jury-heading" className="mt-1 font-heading text-xl font-semibold text-gray-950">Validation and human score</h2>
          </header>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
            <label className="text-sm font-medium text-gray-800" htmlFor="jury-score">
              Human score <span className="font-normal text-gray-500">(optional)</span>
              <Input
                id="jury-score"
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={juryScore}
                onChange={(event) => setJuryScore(event.target.value)}
                className="mt-2 h-10 rounded-md"
              />
            </label>
            <label className="text-sm font-medium text-gray-800" htmlFor="jury-comment">
              Jury comment
              <textarea
                id="jury-comment"
                rows={3}
                maxLength={2000}
                value={juryComment}
                onChange={(event) => setJuryComment(event.target.value)}
                className="mt-2 w-full resize-y rounded-md border border-gray-300 bg-white px-3 py-2 text-sm leading-6 text-gray-900 outline-none focus-visible:ring-2 focus-visible:ring-red-700"
              />
            </label>
          </div>
          {evaluation.juryComment && (
            <p className="max-w-3xl border-l-2 border-gray-400 pl-3 text-sm leading-6 text-gray-700">{evaluation.juryComment}</p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="gap-2 rounded-md"
              disabled={isWorking || status === "FAILED"}
              onClick={() => void submitJuryAction("VALIDATE")}
            >
              {isWorking ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <Check aria-hidden="true" />}
              {hasUnsavedJuryComment ? "Validate and save comment" : "Validate evaluation"}
            </Button>
            <Button
              type="button"
              className="gap-2 rounded-md"
              disabled={isWorking || juryScore.trim() === ""}
              onClick={() => void submitJuryAction("EVALUATE")}
            >
              {isWorking ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <Send aria-hidden="true" />}
              {hasUnsavedJuryComment ? "Save score and comment" : "Save human score"}
            </Button>
          </div>
        </section>
      )}
    </main>
  );
}
