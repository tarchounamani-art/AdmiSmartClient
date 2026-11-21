import { useId } from "react";
import { useController, type Control, type FieldValues } from "react-hook-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/formField/field";
import { cn } from "cn";
import type { SelectFieldConfig } from "../types";

interface SelectFieldProps<TFieldValues extends FieldValues> {
  config: SelectFieldConfig<TFieldValues>;
  control: Control<TFieldValues>;
  className?: string;
}

export function SelectField<TFieldValues extends FieldValues>({
  config,
  control,
  className,
}: SelectFieldProps<TFieldValues>) {
  const generatedId = useId();
  const inputId = `${generatedId}-${String(config.name).replaceAll(".", "-")}`;
  const { field, fieldState } = useController<TFieldValues, typeof config.name>({
    name: config.name,
    control,
    rules: {
      ...config.validation,
      ...(config.required && !config.validation?.required
        ? { required: "This field is required." }
        : {}),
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
      <Select
        name={field.name}
        value={field.value ?? null}
        onValueChange={(value) => field.onChange(value ?? "")}
        disabled={config.disabled}
        required={config.required}
      >
        <SelectTrigger
          id={inputId}
          ref={field.ref}
          onBlur={field.onBlur}
          aria-invalid={fieldState.invalid}
          aria-describedby={describedBy}
          className="w-full"
        >
          <SelectValue placeholder={config.placeholder} />
        </SelectTrigger>
        <SelectContent>
          {config.options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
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