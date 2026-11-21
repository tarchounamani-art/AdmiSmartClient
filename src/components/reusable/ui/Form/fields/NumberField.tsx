import { useId } from "react";
import { useController, type Control, type FieldValues } from "react-hook-form";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/formField/field";
import { cn } from "cn";
import type { NumberFieldConfig } from "../types";

export interface NumberInputProps<TFieldValues extends FieldValues> {
  config: NumberFieldConfig<TFieldValues>;
  control: Control<TFieldValues>;
  className?: string;
}

export function NumberField<TFieldValues extends FieldValues>({
  config,
  control,
  className,
}: NumberInputProps<TFieldValues>) {
  const generatedId = useId();
  const inputId = `${generatedId}-${String(config.name).replaceAll(".", "-")}`;
  const { field, fieldState } = useController<TFieldValues, typeof config.name>({
    name: config.name,
    control,
    rules: {
      ...config.validation,
      required:
        config.validation?.required ??
        (config.required ? "This field is required." : undefined),
      min: config.validation?.min ?? config.min,
      max: config.validation?.max ?? config.max,
    },
  });
  const descriptionId = config.description ? `${inputId}-description` : undefined;
  const errorId = fieldState.error ? `${inputId}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <Field
      data-invalid={fieldState.invalid}
      data-disabled={config.disabled || undefined}
      className={cn(config.className, className)}
    >
      <FieldLabel htmlFor={inputId}>
        {config.label}
        {config.required && <span aria-hidden="true">*</span>}
      </FieldLabel>
      <Input
        id={inputId}
        name={field.name}
        type="number"
        min={config.min}
        max={config.max}
        step={config.step ?? 1}
        placeholder={config.placeholder}
        value={field.value ?? ""}
        onChange={(event) => {
          const inputValue = event.currentTarget.value;
          const numericValue = event.currentTarget.valueAsNumber;
          field.onChange(
            inputValue === "" || Number.isNaN(numericValue)
              ? undefined
              : numericValue,
          );
        }}
        onBlur={field.onBlur}
        ref={field.ref}
        disabled={config.disabled}
        required={config.required}
        aria-invalid={fieldState.invalid}
        aria-describedby={describedBy}
      />
      {config.description && (
        <FieldDescription id={descriptionId}>
          {config.description}
        </FieldDescription>
      )}
      {fieldState.error && (
        <FieldError id={errorId}>
          {fieldState.error.message ?? "Invalid value"}
        </FieldError>
      )}
    </Field>
  );
}
