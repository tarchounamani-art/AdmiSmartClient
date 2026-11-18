import type { ComponentProps } from "react";
import { cn } from "../../libs/utils";
import { Icon } from "@iconify/react";

export type ButtonVariant = "default" | "primary" | "danger";

type ButtonProps = ComponentProps<'button'> & {
  label?: string;
  icon?: string;
  variant?: ButtonVariant;
}

const variantClasses: Record<ButtonVariant, string> = {
  default: "h3 text-white tracking-normal rounded-3xl border border-red-900 bg-red px-6 py-4",
  primary: "inline-flex items-center gap-2 rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white hover:bg-gray-700",
  danger: "inline-flex items-center gap-2 rounded-md border border-red-700 bg-red-700 px-3 py-2 text-sm text-white hover:bg-red-800",
};

export default function Button({ className, icon, label, variant = "default", type = "button", children, ...props }: ButtonProps) {
  return (
    <button {...props} type={type} className={cn(
      variantClasses[variant],
      className
    )}>
      {icon && (
        <Icon icon={icon} aria-hidden="true" />
      )}
      {label ?? children}
    </button>
  )
}
