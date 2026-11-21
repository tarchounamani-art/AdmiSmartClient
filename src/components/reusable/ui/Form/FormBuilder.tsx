import type { Control, FieldValues } from "react-hook-form";
import { TextField } from "./fields/TextField";
import { NumberField } from "./fields/NumberField";
import { SelectField } from "./fields/SelectField";
import { FormGroup } from "./FormGroup";
import type { FormBuilderConfig, FormFieldConfig } from "./types";
import { cn } from "cn";

interface FormBuilderProps<TFieldValues extends FieldValues> {
    config: FormBuilderConfig<TFieldValues>;
    control: Control<TFieldValues>;
    className?: string;
}

export default function FormBuilder<TFieldValues extends FieldValues>({
    config,
    control,
    className,
}: FormBuilderProps<TFieldValues>) {
    const renderField = (field: FormFieldConfig<TFieldValues>) => {
        switch (field.type) {
            case "text":
                return (
                    <TextField
                        key={String(field.name)}
                        config={field}
                        control={control}
                        className={field.className}
                    />
                );
            case "number":
                return (
                    <NumberField
                        key={String(field.name)}
                        config={field}
                        control={control}
                        className={field.className}
                    />
                );
            case "select":
                return (
                    <SelectField
                        key={String(field.name)}
                        config={field}
                        control={control}
                        className={field.className}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <div className={cn("flex flex-col gap-4", className)}>
            {config.groups.map((group, index) => (
                <FormGroup
                    key={group.title ?? index}
                    config={group}
                    className={group.className}
                >
                    {group.fields.map(renderField)}
                </FormGroup>
            ))}
        </div>
    );
}
