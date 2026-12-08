import { useId, type ComponentProps } from "react";
import { cn } from "../../../lib/utils";

type InputProps = ComponentProps<"input"> & {
  label: string;
  className?: string;
  containerClassName?: string;
};

export function Input({
  label,
  id,
  className,
  containerClassName,
  onChange,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const {
    "aria-invalid": ariaInvalid,
    ...inputProps
  } = props;
  const isInvalid = ariaInvalid === true || ariaInvalid === "true";

  return (
    <div
      className={cn(
        // Layout
        "flex w-full flex-col gap-1.5",

        // Appearance
        "rounded-md border bg-white px-3 py-2",
        isInvalid ? "border-red" : "border-gray-300",

        // Interaction
        "transition-all duration-200",
        "hover:border-gray-400",
        "focus-within:border-red focus-within:ring-2 focus-within:ring-red/20",
        containerClassName
      )}
    >
      <label
        htmlFor={inputId}
        className={cn("text-xs font-medium", isInvalid ? "text-red" : "text-gray-600")}
      >
        {label}
      </label>

      <input
        {...inputProps}
        id={inputId}
        onChange={onChange}
        aria-invalid={ariaInvalid}
        className={cn(
          // Layout
          "w-full bg-transparent outline-none",

          // Typography
          "font-sans text-sm font-normal leading-5 tracking-normal text-gray-950 placeholder:text-gray-400",

          // Disabled
          "disabled:cursor-not-allowed disabled:opacity-50",

          className
        )}
      />
    </div>
  );
}