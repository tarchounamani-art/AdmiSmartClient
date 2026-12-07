import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpenCheck, LoaderCircle } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/reusable/ui/Button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { testSessionService } from "@/services/testSessionService";

type CefrLanguage = "EN" | "FR";

export default function BeginLangtest() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState<CefrLanguage>("EN");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const sessions = await testSessionService.getTestsByCandidat();
      const activeSession = sessions.find((item) =>
        item.testCategory === "CECRL"
        && item.language === language
        && item.status === "IN_PROGRESS"
        && !item.completed,
      );
      if (activeSession) {
        toast.info("Continuing your active assessment.");
        navigate(`/candidat/lang-test-session/${activeSession.id}`);
        return;
      }

      const session = await testSessionService.startTest({
        language,
        testCategory: "CECRL",
      });
      toast.success(`${language === "EN" ? "English" : "French"} assessment started.`);
      navigate(`/candidat/lang-test-session/${session.id}`);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Unable to start the assessment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Link
        to="/candidat/lang-test"
        className="inline-flex min-h-10 items-center gap-2 rounded-md text-sm font-medium text-gray-600 transition-colors hover:text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to language tests
      </Link>

      <header className="border-b border-gray-200 pb-5">
        <p className="text-xs font-semibold uppercase text-red-700">New assessment</p>
        <h1 className="mt-1 font-heading text-2xl font-semibold text-gray-950 sm:text-3xl">
          Start a language test
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-600">
          Select the language you want to assess. Your session and selected test configuration will be recorded in your history.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-lg border border-gray-200 bg-white p-4 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-red-50 text-red-800">
              <BookOpenCheck aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="font-heading text-base font-semibold text-gray-950">CEFR language assessment</h2>
              <p className="mt-1 text-sm leading-5 text-gray-600">
                Your test will use the active configuration for the selected language.
              </p>
            </div>
          </div>

          <div className="mt-6 max-w-md space-y-2">
            <label htmlFor="assessment-language" className="text-sm font-medium text-gray-900">
              Test language
            </label>
            <Select
              value={language}
              onValueChange={(value) => {
                if (value === "EN" || value === "FR") setLanguage(value);
              }}
              disabled={isSubmitting}
            >
              <SelectTrigger id="assessment-language" className="h-11 w-full bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="EN">English</SelectItem>
                <SelectItem value="FR">Français</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </section>

        <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => navigate("/candidat/lang-test")}
            className="h-11 w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting} className="h-11 w-full sm:w-auto">
            {isSubmitting ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <ArrowRight aria-hidden="true" />
            )}
            {isSubmitting ? "Preparing test..." : "Begin assessment"}
          </Button>
        </div>
      </form>
    </main>
  );
}
