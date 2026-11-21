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
  MainQuestionType,
} from "@/entities/ConfigMain";
import { configMainService } from "@/services/configMainService";
import { FieldError as FieldErrorMessage } from "@/components/ui/formField/field";
import { cn } from "cn";

interface ConfigMainFormValues {
  description: string;
  questionsPrompt: string;
  questionsPerType: Record<MainQuestionType, number | undefined>;
  duration: number | undefined;
}

const defaultValues: ConfigMainFormValues = {
  description: "Main test configuration",
  questionsPrompt: "",
  questionsPerType: { QCM: 3, QROC: 2, WRITING: 1 },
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
      ],
    },
  ],
} satisfies FormBuilderConfig<ConfigMainFormValues>;

interface CreateMainConfigProps {
  className?: string;
}

export default function CreateMainConfig({ className }: CreateMainConfigProps) {
  const navigate = useNavigate();
  const form = useForm<ConfigMainFormValues>({
    defaultValues,
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const onSubmit: SubmitHandler<ConfigMainFormValues> = async (values) => {
    form.clearErrors("root.server");

    try {
      const payload: CreateConfigMainPayload = {
        description: values.description.trim(),
        questionsPrompt: values.questionsPrompt.trim() || undefined,
        questionsPerType: {
          QCM: requireNumber(values.questionsPerType.QCM, "QCM questions"),
          QROC: requireNumber(values.questionsPerType.QROC, "QROC questions"),
          WRITING: requireNumber(values.questionsPerType.WRITING, "Writing questions"),
        },
        duration: requireNumber(values.duration, "Duration"),
      };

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
