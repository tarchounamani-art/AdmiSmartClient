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
  ConfigDifficulty,
  ConfigLanguage,
  ConfigLevel,
  CreateConfigPayload,
} from "@/entities/Config";
import { configService } from "@/services/configLangService";
import { FieldError as FieldErrorMessage } from "@/components/ui/formField/field";
import { cn } from "cn";

interface ConfigFormValues {
  language: ConfigLanguage;
  description: string;
  questionsPerLevel: Record<ConfigLevel, number | undefined>;
  questionsPerDifficulty: Record<ConfigDifficulty, number | undefined>;
  difficultyWeights: Record<ConfigDifficulty, number | undefined>;
  levelWeights: Record<ConfigLevel, number | undefined>;
  levelPercentageThresholds: Record<ConfigLevel, number | undefined>;
  duration: number | undefined;
}

const defaultValues: ConfigFormValues = {
  language: "FR",
  description: "French placement test",
  questionsPerLevel: { A1: 5, A2: 5, B1: 5, B2: 5, C1: 3, C2: 0 },
  questionsPerDifficulty: { "1": 5, "2": 4, "3": 10 },
  difficultyWeights: { "1": 1, "2": 2, "3": 3 },
  levelWeights: { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 },
  levelPercentageThresholds: { A1: 20, A2: 15, B1: 35, B2: 65, C1: 80, C2: 95 },
  duration: 30,
};

function wholeNumberField(
  name: NumberFieldPath<ConfigFormValues>,
  label: string,
  minimum: number,
  maximum?: number,
): NumberFieldConfig<ConfigFormValues> {
  return {
    name,
    type: "number",
    label,
    placeholder: "Enter a number",
    required: true,
    min: minimum,
    max: maximum,
    validation: {
      required: `${label} is required.`,
      min: {
        value: minimum,
        message: `Enter at least ${minimum}.`,
      },
      ...(maximum !== undefined
        ? {
            max: {
              value: maximum,
              message: `Enter no more than ${maximum}.`,
            },
          }
        : {}),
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
      description: "Choose the language and describe this placement test.",
      layout: "vertical",
      fields: [
        {
          name: "language",
          type: "select",
          label: "Test language",
          placeholder: "Select a language",
          options: [
            { label: "Français", value: "FR" },
            { label: "English", value: "EN" },
          ],
          required: true,
          validation: {
            required: "Language is required.",
          },
        },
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
            }
          },
        },
        wholeNumberField("duration", "Duration (minutes)", 1),
      ],
    },
    {
      title: "Questions per language level",
      description: "Set the number of questions assigned to each CEFR level.",
      layout: "grid",
      fields: [
        wholeNumberField("questionsPerLevel.A1", "A1 questions", 0),
        wholeNumberField("questionsPerLevel.A2", "A2 questions", 0),
        wholeNumberField("questionsPerLevel.B1", "B1 questions", 0),
        wholeNumberField("questionsPerLevel.B2", "B2 questions", 0),
        wholeNumberField("questionsPerLevel.C1", "C1 questions", 0),
        wholeNumberField("questionsPerLevel.C2", "C2 questions", 0),
      ],
    },
    {
      title: "Questions per difficulty",
      description: "Set how many questions are drawn for each difficulty.",
      layout: "grid",
      fields: [
        wholeNumberField("questionsPerDifficulty.1", "Difficulty 1 questions", 0),
        wholeNumberField("questionsPerDifficulty.2", "Difficulty 2 questions", 0),
        wholeNumberField("questionsPerDifficulty.3", "Difficulty 3 questions", 0),
      ],
    },
    {
      title: "Difficulty weights",
      description: "Weights must be positive whole numbers.",
      layout: "grid",
      fields: [
        wholeNumberField("difficultyWeights.1", "Difficulty 1 weight", 1),
        wholeNumberField("difficultyWeights.2", "Difficulty 2 weight", 1),
        wholeNumberField("difficultyWeights.3", "Difficulty 3 weight", 1),
      ],
    },
    {
      title: "Language-level weights",
      description: "Weights must be positive whole numbers.",
      layout: "grid",
      fields: [
        wholeNumberField("levelWeights.A1", "A1 weight", 1),
        wholeNumberField("levelWeights.A2", "A2 weight", 1),
        wholeNumberField("levelWeights.B1", "B1 weight", 1),
        wholeNumberField("levelWeights.B2", "B2 weight", 1),
        wholeNumberField("levelWeights.C1", "C1 weight", 1),
        wholeNumberField("levelWeights.C2", "C2 weight", 1),
      ],
    },
    {
      title: "Level percentage thresholds",
      description: "Enter a percentage from 0 to 100 for each level.",
      layout: "grid",
      fields: [
        wholeNumberField("levelPercentageThresholds.A1", "A1 threshold (%)", 0, 100),
        wholeNumberField("levelPercentageThresholds.A2", "A2 threshold (%)", 0, 100),
        wholeNumberField("levelPercentageThresholds.B1", "B1 threshold (%)", 0, 100),
        wholeNumberField("levelPercentageThresholds.B2", "B2 threshold (%)", 0, 100),
        wholeNumberField("levelPercentageThresholds.C1", "C1 threshold (%)", 0, 100),
        wholeNumberField("levelPercentageThresholds.C2", "C2 threshold (%)", 0, 100),
      ],
    },
  ],
} satisfies FormBuilderConfig<ConfigFormValues>;

interface CreateConfigProps {
  className?: string;
}

export default function CreateLangConfig({ className }: CreateConfigProps) {
  const navigate = useNavigate();
  const form = useForm<ConfigFormValues>({
    defaultValues,
    mode: "onBlur",
    reValidateMode: "onChange"
  });

  const onSubmit: SubmitHandler<ConfigFormValues> = async (values) => {
    form.clearErrors("root.server");

    try {
      const payload: CreateConfigPayload = {
        language: values.language,
        description: values.description.trim(),
        questionsPerLevel: {
          A1: requireNumber(values.questionsPerLevel.A1, "A1 questions"),
          A2: requireNumber(values.questionsPerLevel.A2, "A2 questions"),
          B1: requireNumber(values.questionsPerLevel.B1, "B1 questions"),
          B2: requireNumber(values.questionsPerLevel.B2, "B2 questions"),
          C1: requireNumber(values.questionsPerLevel.C1, "C1 questions"),
          C2: requireNumber(values.questionsPerLevel.C2, "C2 questions"),
        },
        questionsPerDifficulty: {
          "1": requireNumber(values.questionsPerDifficulty["1"], "Difficulty 1 questions"),
          "2": requireNumber(values.questionsPerDifficulty["2"], "Difficulty 2 questions"),
          "3": requireNumber(values.questionsPerDifficulty["3"], "Difficulty 3 questions"),
        },
        difficultyWeights: {
          "1": requireNumber(values.difficultyWeights["1"], "Difficulty 1 weight"),
          "2": requireNumber(values.difficultyWeights["2"], "Difficulty 2 weight"),
          "3": requireNumber(values.difficultyWeights["3"], "Difficulty 3 weight"),
        },
        levelWeights: {
          A1: requireNumber(values.levelWeights.A1, "A1 weight"),
          A2: requireNumber(values.levelWeights.A2, "A2 weight"),
          B1: requireNumber(values.levelWeights.B1, "B1 weight"),
          B2: requireNumber(values.levelWeights.B2, "B2 weight"),
          C1: requireNumber(values.levelWeights.C1, "C1 weight"),
          C2: requireNumber(values.levelWeights.C2, "C2 weight"),
        },
        levelPercentageThresholds: {
          A1: requireNumber(values.levelPercentageThresholds.A1, "A1 threshold"),
          A2: requireNumber(values.levelPercentageThresholds.A2, "A2 threshold"),
          B1: requireNumber(values.levelPercentageThresholds.B1, "B1 threshold"),
          B2: requireNumber(values.levelPercentageThresholds.B2, "B2 threshold"),
          C1: requireNumber(values.levelPercentageThresholds.C1, "C1 threshold"),
          C2: requireNumber(values.levelPercentageThresholds.C2, "C2 threshold"),
        },
        duration: requireNumber(values.duration, "Duration"),
      };

      const createdConfig = await configService.createConfig(payload);
      toast.success(`Configuration v${createdConfig.version} created.`);
      navigate("/admin/configs/lang");
    } catch (error: unknown) {
      form.setError("root.server", {
        type: "server",
        message:
          error instanceof Error
            ? error.message
            : "The configuration could not be saved.",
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
          Create test configuration
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Set question distribution, scoring weights, and level thresholds for a language test.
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
