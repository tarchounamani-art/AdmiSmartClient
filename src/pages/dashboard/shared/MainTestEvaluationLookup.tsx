import { useContext, useState } from "react";
import { ArrowRight, ClipboardList } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "@/context/AuthContext";
import { Button } from "@/components/reusable/ui/Button";
import { Input } from "@/components/ui/input";

export default function MainTestEvaluationLookup() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [sessionId, setSessionId] = useState("");
  const [error, setError] = useState<string | null>(null);

  const openEvaluation = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedId = Number(sessionId.trim());
    if (!Number.isSafeInteger(parsedId) || parsedId < 1) {
      setError("Enter a valid session ID.");
      return;
    }

    const basePath = user?.role === "ADMIN" ? "/admin/main-test-evaluations" : "/jury/evaluations";
    navigate(`${basePath}/${parsedId}`);
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="border-b border-gray-200 pb-5">
        <p className="text-xs font-semibold uppercase text-red-700">MAIN_TEST</p>
        <h1 className="mt-1 font-heading text-2xl font-semibold text-gray-950">Evaluation review</h1>
      </header>

      <form onSubmit={openEvaluation} className="mt-7 max-w-xl rounded-md border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <label htmlFor="evaluation-session-id" className="text-sm font-semibold text-gray-900">Session ID</label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <Input
            id="evaluation-session-id"
            inputMode="numeric"
            pattern="[0-9]*"
            value={sessionId}
            onChange={(event) => {
              setSessionId(event.target.value);
              setError(null);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "evaluation-session-error" : undefined}
            className="h-10 rounded-md"
          />
          <Button type="submit" className="h-10 gap-2 rounded-md">
            <ClipboardList aria-hidden="true" className="size-4" />
            Open evaluation
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </div>
        {error && <p id="evaluation-session-error" role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      </form>
    </main>
  );
}
