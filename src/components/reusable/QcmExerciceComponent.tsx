import { AlertCircle, Check } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import type { SessionQuestionForTest } from "@/entities/Session";

interface QcmExerciceComponentProps {
  item: SessionQuestionForTest;
  questionNumber: number;
  totalQuestions: number;
  selectedOptionIds: number[];
  onSelectionChange: (optionId: number, selected: boolean) => void;
  disabled?: boolean;
  unanswered?: boolean;
}

export default function QcmExerciceComponent({
  item,
  questionNumber,
  totalQuestions,
  selectedOptionIds,
  onSelectionChange,
  disabled = false,
  unanswered = false,
}: QcmExerciceComponentProps) {
  const { question } = item;

  return (
    <Card
      id={`question-${question.id}`}
      className={`scroll-mt-24 rounded-lg border bg-white shadow-none ${unanswered ? "border-amber-300" : "border-gray-200"}`}
    >
      <CardHeader className="gap-4 border-b border-gray-100 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-gray-950 font-heading text-sm font-semibold text-white">
            {String(questionNumber).padStart(2, "0")}
          </span>
          <div className="min-w-0">
            <CardTitle className="text-sm font-semibold text-gray-500">
              Question {questionNumber} of {totalQuestions}
            </CardTitle>
            <p className="mt-2 text-base font-medium leading-7 text-gray-950 sm:text-lg">
              {question.text}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 pl-12 sm:shrink-0 sm:pl-0">
          <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-800">
            {question.languageLevel}
          </span>
          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
            Difficulty {question.difficulty}
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-4">
        <fieldset disabled={disabled}>
          <legend className="mb-3 text-xs font-semibold uppercase text-gray-500">
            Select all answers that apply
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {question.options.map((option, index) => {
              const isSelected = selectedOptionIds.includes(option.id);
              const optionId = `question-${question.id}-option-${option.id}`;

              return (
                <label
                  className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-md border px-3 py-3 transition-colors ${isSelected ? "border-red-300 bg-red-50" : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"} ${disabled ? "cursor-not-allowed opacity-70" : ""}`}
                  htmlFor={optionId}
                  key={option.id}
                >
                  <Checkbox
                    id={optionId}
                    checked={isSelected}
                    onCheckedChange={(checked) => onSelectionChange(option.id, checked)}
                    aria-label={`Option ${index + 1}: ${option.text}`}
                  />
                  <span className="flex size-7 shrink-0 items-center justify-center rounded border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-600">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="min-w-0 flex-1 text-sm leading-5 text-gray-900">
                    {option.text}
                  </span>
                  {isSelected && <Check aria-hidden="true" className="size-4 shrink-0 text-red-700" />}
                </label>
              );
            })}
          </div>
        </fieldset>
        {unanswered && (
          <p className="flex items-center gap-2 text-sm text-amber-800" role="status">
            <AlertCircle aria-hidden="true" className="size-4" />
            Choose at least one answer before submitting.
          </p>
        )}
      </CardContent>
    </Card>
  );
}