import type { ReactNode } from "react";


export interface FormFieldProp{
    name: string;
    label: string;
    type?: string;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    defaultValue?: string;
    options?: { label: string; value: string }[];
    component?: ReactNode;
}

export interface FormProps {
    fields: FormFieldProp[];
    initialValues?: Record<string, any>;
    onSubmit: (values: Record<string, any>) => void;
    submitLabel?: string;
}