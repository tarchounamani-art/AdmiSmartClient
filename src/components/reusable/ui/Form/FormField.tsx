import { useId, type ComponentProps } from "react";
import { Input } from "../Input";

type FormFieldProps = ComponentProps<typeof Input> & {
  error?: string;
};

export function FormField({ error, id, ...props }: FormFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const {
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
    ...inputProps
  } = props;
  const errorId = `${inputId}-error`;
  const describedBy = [ariaDescribedby, error ? errorId : undefined]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="w-full">
      <Input
        {...inputProps}
        id={inputId}
        aria-invalid={error ? true : ariaInvalid}
        aria-describedby={describedBy}
      />
      {error && (
        <p id={errorId} className="caption mt-1 text-red" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}