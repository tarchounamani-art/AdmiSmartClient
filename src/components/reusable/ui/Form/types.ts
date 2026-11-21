import type {
  FieldPath,
  FieldPathByValue,
  FieldValues,
  RegisterOptions,
} from "react-hook-form";

export type TextFieldPath<T extends FieldValues> = FieldPathByValue<
  T,
  string | undefined
>;
export type NumberFieldPath<T extends FieldValues> = FieldPathByValue<
  T,
  number | undefined
>;
export type SelectFieldPath<T extends FieldValues> = FieldPathByValue<
  T,
  string | undefined
>;

export interface SharedFieldConfig<
  T extends FieldValues,
  TName extends FieldPath<T>,
> {
  name: TName;
  label: string;
  description?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  validation?: RegisterOptions<T, TName>;
}

export interface TextFieldConfig<T extends FieldValues>
  extends SharedFieldConfig<T, TextFieldPath<T>> {
  type: "text";
  inputType?: "text" | "email" | "password" | "tel" | "url" | "search";
}

export interface NumberFieldConfig<T extends FieldValues>
  extends SharedFieldConfig<T, NumberFieldPath<T>> {
  type: "number";
  min?: number;
  max?: number;
  step?: number | "any";
}

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectFieldConfig<T extends FieldValues>
  extends SharedFieldConfig<T, SelectFieldPath<T>> {
  type: "select";
  options: readonly SelectOption[];
}

export type FormFieldConfig<T extends FieldValues> =
  | TextFieldConfig<T>
  | NumberFieldConfig<T>
  | SelectFieldConfig<T>;

export interface FormGroupConfig<T extends FieldValues> {
  title?: string;
  description?: string;
  layout?: "vertical" | "grid";
  className?: string;
  fields: FormFieldConfig<T>[];
}

export interface FormBuilderConfig<T extends FieldValues> {
  groups: FormGroupConfig<T>[];
}
