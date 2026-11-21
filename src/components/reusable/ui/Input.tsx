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
        "w-full flex flex-col gap-1",

        // Appearance
        "bg-white border rounded-3xl px-4 py-3",
        isInvalid ? "border-red" : "border-grey",

        // Interaction
        "transition-all duration-200",
        "hover:border-gray-400",
        "focus-within:border-red focus-within:ring-2 focus-within:ring-red/20",
        containerClassName
      )}
    >
      <label
        htmlFor={inputId}
        className={cn("caption", isInvalid ? "text-red" : "text-grey")}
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
          "eyebrow text-black placeholder:text-grey",

          // Disabled
          "disabled:cursor-not-allowed disabled:opacity-50",

          className
        )}
      />
    </div>
  );
}