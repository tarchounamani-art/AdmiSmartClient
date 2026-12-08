import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Button } from "@/components/reusable/ui/Button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CandidateTestSession, ProgramSummary } from "@/entities/Session";
import { testSessionService } from "@/services/testSessionService";

export default function BeginMainTest() {
  const navigate = useNavigate();
  const [programs, setPrograms] = useState<ProgramSummary[]>([]);
  const [activeSession, setActiveSession] = useState<CandidateTestSession | null>(null);
  const [programId, setProgramId] = useState("");
  const [language, setLanguage] = useState<"EN" | "FR">("EN");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadStartData = async () => {
      try {
        const [sessions, programList] = await Promise.all([
          testSessionService.getTestsByCandidat(),
          testSessionService.getPrograms().catch(() => []),
        ]);
        if (!active) return;
        setPrograms(programList);
        setProgramId(String(programList[0]?.id ?? ""));
        setActiveSession(sessions.find((session) =>
          session.testCategory === "MAIN_TEST"
          && session.status === "IN_PROGRESS"
          && !session.completed,
        ) ?? null);
      } catch (error: unknown) {
        if (active) setLoadError(error instanceof Error ? error.message : "Unable to load main assessment details.");
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadStartData();
    return () => {
      active = false;
    };
  }, []);

  const continueSession = () => {
    if (!activeSession) return;
    navigate(`/candidat/main-test-session/${activeSession.id}`);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (activeSession) {
      continueSession();
      return;
    }
    if (!programId) {
      toast.error("Select a program before starting the assessment.");
      return;
    }

    setIsSubmitting(true);
    try {
      const session = await testSessionService.startTest({
        language,
        testCategory: "MAIN_TEST",
        programId: Number(programId),
      });
      navigate(`/candidat/main-test-session/${session.id}`);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Unable to start the main assessment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <main className="mx-auto flex min-h-96 max-w-4xl items-center justify-center px-4 py-12">
        <p className="flex items-center gap-2 text-sm text-gray-600" role="status">
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          Loading assessment options...
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Link
        to="/candidat/main-test-history"
        className="inline-flex min-h-10 items-center gap-2 rounded-md text-sm font-medium text-gray-600 transition-colors hover:text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to main assessment
      </Link>

      <header className="border-b border-gray-200 pb-5">
        <p className="text-xs font-semibold uppercase text-red-700">Main assessment</p>
        <h1 className="mt-1 font-heading text-2xl font-semibold text-gray-950 sm:text-3xl">
          {activeSession ? "Continue your assessment" : "Start your assessment"}
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-600">
          Answer the written questions first, then check your recording devices before the spoken response section.
        </p>
      </header>

      <section aria-label="Main assessment preparation" className="overflow-hidden rounded-lg bg-gray-950 text-white">
        <div className="border-l-4 border-red-600 px-5 py-6 sm:px-7 sm:py-7">
          <p className="text-xs font-semibold uppercase text-red-300">Before you begin</p>
          <h2 className="mt-2 font-heading text-xl font-semibold sm:text-2xl">
            {activeSession ? "Your assessment is ready to continue" : "Prepare your assessment session"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-300">
            Use a stable internet connection and confirm that your camera and microphone are available.
          </p>
        </div>
      </section>

      {loadError ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {loadError}
        </p>
      ) : activeSession ? (
        <section className="flex flex-col gap-4 rounded-md border border-gray-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-950">Assessment in progress</h2>
            <p className="mt-1 text-sm text-gray-600">Session #{activeSession.id}</p>
          </div>
          <Button type="button" onClick={continueSession} className="h-10 gap-2">
            Continue assessment <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </section>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="grid gap-5 rounded-md border border-gray-200 bg-white p-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="main-test-program" className="text-sm font-medium text-gray-900">Program</label>
              <Select value={programId} onValueChange={(value) => {
                if (value) setProgramId(value);
              }} disabled={programs.length === 0}>
                <SelectTrigger id="main-test-program" className="h-11 w-full bg-white">
                  <SelectValue placeholder="Select a program">
                    {(value: string | null) => {
                      if (!value) return "Select a program";
                      return programs.find((program) => String(program.id) === value)?.name ?? "Select a program";
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {programs.map((program) => (
                    <SelectItem key={program.id} value={String(program.id)}>{program.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {programs.length === 0 && <p className="text-sm text-amber-800">No programs are available yet.</p>}
            </div>
            <div className="space-y-2">
              <label htmlFor="main-test-language" className="text-sm font-medium text-gray-900">Question language</label>
              <Select value={language} onValueChange={(value) => {
                if (value === "EN" || value === "FR") setLanguage(value);
              }}>
                <SelectTrigger id="main-test-language" className="h-11 w-full bg-white">
                  <SelectValue>
                    {(value: string | null) => value === "FR" ? "Français" : value === "EN" ? "English" : "Select a language"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EN">English</SelectItem>
                  <SelectItem value="FR">Français</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </section>
          <div className="flex justify-end border-t border-gray-200 pt-5">
            <Button type="submit" disabled={isSubmitting || !programId} className="h-11 gap-2">
              {isSubmitting ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <ArrowRight aria-hidden="true" className="size-4" />}
              {isSubmitting ? "Preparing assessment..." : "Begin assessment"}
            </Button>
          </div>
        </form>
      )}
    </main>
  );
}