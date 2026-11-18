import type { ChangeEventHandler } from "react";
import { Input } from "../Input";

export interface FormFieldProps {
    id: string;
    name: string;
    label: string;
    type?: string;
    placeholder?: string;
    value?: string;
    required?: boolean;
    disabled?: boolean;
    error?: string;
    helperText?: string;
    onChange: ChangeEventHandler<HTMLInputElement>;
    onBlur?: () => void;
}

export default function FormField({
    id,
    name,
    label,
    type = "text",
    placeholder,
    value = "",
    required = false,
    disabled = false,
    error,
    helperText,
    onChange,
    onBlur
}: FormFieldProps) {

    return (
        <div className="flex flex-col gap-1.5">

            <Input
                id={id}
                name={name}
                label={label}
                type={type}
                value={value}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
                aria-invalid={Boolean(error)}
                onChange={onChange}
                onBlur={onBlur}
            />

            {helperText && !error && (
                <p className="text-xs text-gray-500">
                    {helperText}
                </p>
            )}

            {error && (
                <p className="text-xs text-red-500" role="alert">
                    {error}
                </p>
            )}

        </div>
    );
}