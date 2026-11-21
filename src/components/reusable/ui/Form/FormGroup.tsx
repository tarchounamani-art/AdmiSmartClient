import type { ReactNode } from "react";
import type { FieldValues } from "react-hook-form";
import {
  FieldDescription,
  FieldGroup as FieldGroupPrimitive,
  FieldLegend,
  FieldSet,
} from "@/components/ui/formField/field";
import { cn } from "cn";
import type { FormGroupConfig } from "./types";

interface FormGroupProps<TFieldValues extends FieldValues> {
  config: FormGroupConfig<TFieldValues>;
  children: ReactNode;
  className?: string;
}

export function FormGroup<TFieldValues extends FieldValues>({
  config,
  children,
  className,
}: FormGroupProps<TFieldValues>) {
  return (
    <FieldSet
      className={cn(
        "rounded-md border border-border bg-card px-4 py-4 shadow-sm sm:px-5 sm:py-5",
        config.className,
        className
      )}
    >
      {config.title && (
        <FieldLegend className="px-1 text-sm font-semibold text-foreground sm:text-base">
          {config.title}
        </FieldLegend>
      )}
      {config.description && (
        <FieldDescription className="text-muted-foreground">
          {config.description}
        </FieldDescription>
      )}
      <FieldGroupPrimitive
        className={cn(
          config.layout === "grid"
            ? "grid grid-cols-1 gap-4 sm:grid-cols-2"
            : "flex flex-col gap-5"
        )}
      >
        {children}
      </FieldGroupPrimitive>
    </FieldSet>
  );
}