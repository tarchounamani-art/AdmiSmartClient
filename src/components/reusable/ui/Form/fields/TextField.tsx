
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
import type { TextFieldConfig } from "../types";

interface TextFieldProps<TFieldValues extends FieldValues> {
    config: TextFieldConfig<TFieldValues>;
    control: Control<TFieldValues>;
    className?: string;
}

export function TextField<TFieldValues extends FieldValues>({
    config,
    control,
    className,
}: TextFieldProps<TFieldValues>) {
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
            <Input
                id={inputId}
                name={field.name}
                type={config.inputType ?? "text"}
                placeholder={config.placeholder}
                value={field.value ?? ""}
                onChange={field.onChange}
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