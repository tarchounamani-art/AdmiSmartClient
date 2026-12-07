import { useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Button } from "@/components/reusable/ui/Button";
import FormBuilder from "@/components/reusable/ui/Form/FormBuilder";
import type {
  FormBuilderConfig,
  NumberFieldConfig,
  NumberFieldPath,
} from "@/components/reusable/ui/Form/types";
import type {
  CreateConfigMainPayload,
  ConfigMainLanguage,
  MainRecordingType,
  MainQuestionType,
} from "@/entities/ConfigMain";
import { configMainService } from "@/services/configMainService";
import { FieldError as FieldErrorMessage } from "@/components/ui/formField/field";
import { cn } from "cn";
import { programService } from "@/services/programService";
import type { Program } from "@/entities/Program";

interface ConfigMainFormValues {
  language: ConfigMainLanguage;
  programId: number | undefined;
  description: string;
  questionsPrompt: string;
  questionsPerType: Record<MainQuestionType, number | undefined>;
  duration: number | undefined;
  mediaQuestionPrompt: string;
  mediaType: MainRecordingType;
  minDurationSeconds: number | undefined;
  maxDurationSeconds: number | undefined;
}

const defaultValues: ConfigMainFormValues = {
  language: "FR",
  programId: undefined,
  description: "Main test configuration",
  questionsPrompt: "",
  mediaQuestionPrompt: "Speak clearly and stay within the configured recording duration.",
  mediaType: "VIDEO",
  minDurationSeconds: 10,
  maxDurationSeconds: 120,
  questionsPerType: { QCM: 3, QROC: 2, WRITING: 1, MEDIA: 1 },
  duration: 60,
};

function wholeNumberField(
  name: NumberFieldPath<ConfigMainFormValues>,
  label: string,
  minimum: number,
): NumberFieldConfig<ConfigMainFormValues> {
  return {
    name,
    type: "number",
    label,
    placeholder: "Enter a number",
    required: true,
    min: minimum,
    validation: {
      required: `${label} is required.`,
      min: {
        value: minimum,
        message: `Enter at least ${minimum}.`,
      },
      validate: (value) => {
        if (value === undefined) return `${label} is required.`;
        return Number.isInteger(value) || "Enter a whole number.";
      },
    },
  };
}

function requireNumber(value: number | undefined, label: string): number {
  if (value === undefined || !Number.isFinite(value)) {
    throw new Error(`${label} is required.`);
  }
  return value;
}

const formConfig = {
  groups: [
    {
      title: "Configuration details",
      description: "Describe the main test and set its duration.",
      layout: "vertical",
      fields: [
        {
          name: "description",
          type: "text",
          label: "Description",
          placeholder: "Enter a description",
          required: true,
          validation: {
            required: "Description is required.",
            maxLength: {
              value: 200,
              message: "Use no more than 200 characters.",
            },
          },
        },
        {
          name: "questionsPrompt",
          type: "text",
          label: "Question prompt",
          placeholder: "Optional instructions for question generation",
          description: "Leave blank to use the default generation prompt.",
        },
        wholeNumberField("duration", "Duration (minutes)", 1),
      ],
    },
    {
      title: "Questions per type",
      description: "Set the number of questions generated for each type.",
      layout: "grid",
      fields: [
        wholeNumberField("questionsPerType.QCM", "QCM questions", 0),
        wholeNumberField("questionsPerType.QROC", "QROC questions", 0),
        wholeNumberField("questionsPerType.WRITING", "Writing questions", 0),
        wholeNumberField("questionsPerType.MEDIA", "Recorded response questions", 1),
      ],
    },
    {
      title: "Recorded response",
      description: "Set candidate instructions, recording type, and permitted duration.",
      layout: "grid",
      fields: [
        {
          name: "mediaQuestionPrompt",
          type: "text",
          label: "Candidate instructions",
          placeholder: "Speak clearly and stay within the configured recording duration.",
          required: true,
          validation: {
            required: "The recorded-response question is required.",
            maxLength: {
              value: 500,
              message: "Use no more than 500 characters.",
            },
          },
        },
        {
          name: "mediaType",
          type: "select",
          label: "Recording type",
          required: true,
          options: [
            { label: "Video", value: "VIDEO" },
            { label: "Audio", value: "AUDIO" },
          ],
        },
        wholeNumberField("minDurationSeconds", "Minimum duration (seconds)", 1),
        wholeNumberField("maxDurationSeconds", "Maximum duration (seconds)", 1),
      ],
    },
  ],
} satisfies FormBuilderConfig<ConfigMainFormValues>;

interface CreateMainConfigProps {
  className?: string;
}

export default function CreateMainConfig({ className }: CreateMainConfigProps) {
  const navigate = useNavigate();
  const [programs, setPrograms] = useState<Program[]>([]);

  useEffect(() => {
    void programService.getPrograms()
      .then(setPrograms)
      .catch((error: unknown) => toast.error(error instanceof Error ? error.message : "Failed to load programs."));
  }, []);
  const form = useForm<ConfigMainFormValues>({
    defaultValues,
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const onSubmit: SubmitHandler<ConfigMainFormValues> = async (values) => {
    form.clearErrors("root.server");

    try {
      if (values.programId === undefined) {
        throw new Error("Program is required.");
      }
      const payload: CreateConfigMainPayload = {
        language: values.language,
        programId: values.programId,
        description: values.description.trim(),
        questionsPrompt: values.questionsPrompt.trim() || undefined,
        mediaQuestionPrompt: values.mediaQuestionPrompt.trim(),
        mediaType: values.mediaType,
        minDurationSeconds: requireNumber(values.minDurationSeconds, "Minimum recording duration"),
        maxDurationSeconds: requireNumber(values.maxDurationSeconds, "Maximum recording duration"),
        questionsPerType: {
          QCM: requireNumber(values.questionsPerType.QCM, "QCM questions"),
          QROC: requireNumber(values.questionsPerType.QROC, "QROC questions"),
          WRITING: requireNumber(values.questionsPerType.WRITING, "Writing questions"),
          MEDIA: requireNumber(values.questionsPerType.MEDIA, "Recorded response questions"),
        },
        duration: requireNumber(values.duration, "Duration"),
      };
      if (payload.minDurationSeconds > payload.maxDurationSeconds || payload.maxDurationSeconds > 3600) {
        throw new Error("Recording duration must be ordered and no longer than 3600 seconds.");
      }

      const createdConfig = await configMainService.createConfigMain(payload);
      toast.success(`Main configuration v${createdConfig.version} created.`);
      navigate("/admin/configs/main");
    } catch (error: unknown) {
      form.setError("root.server", {
        type: "server",
        message:
          error instanceof Error
            ? error.message
            : "The main configuration could not be saved.",
      });
    }
  };

  const rootError = form.formState.errors.root?.server?.message;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Assessment settings
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-foreground">
          Create main test configuration
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Configure the question mix and duration for the main assessment.
        </p>
      </header>

      <form
        className={cn("flex w-full flex-col gap-5", className)}
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium text-foreground">
            Test language
            <select
              {...form.register("language", { required: "Language is required." })}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="FR">Français</option>
              <option value="EN">English</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium text-foreground">
            Program
            <select
              {...form.register("programId", { required: "Program is required.", valueAsNumber: true })}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              defaultValue=""
            >
              <option value="" disabled>Select a program</option>
              {programs.map((program) => (
                <option key={program.id} value={program.id}>{program.name}</option>
              ))}
            </select>
          </label>
        </div>

        <FormBuilder config={formConfig} control={form.control} />

        {rootError && <FieldErrorMessage>{rootError}</FieldErrorMessage>}

        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Saving..." : "Save configuration"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={form.formState.isSubmitting}
            onClick={() => form.reset()}
          >
            Reset
          </Button>
        </div>
      </form>
    </section>
  );
}
