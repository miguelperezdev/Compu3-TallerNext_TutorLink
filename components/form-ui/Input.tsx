import type { InputHTMLAttributes } from "react";
import { Field, describedBy } from "./Field";
import { fieldClasses } from "./fieldStyles";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
    label: string;
    name: string;
    hint?: string;
    error?: string;
};

export function Input({ label, name, id, hint, error, className = "", ...props }: InputProps) {
    // `id` solo hace falta si dos formularios de la misma pantalla repiten `name`.
    const fieldId = id ?? name;
    return (
        <Field label={label} name={fieldId} hint={hint} error={error}>
            <input
                id={fieldId}
                name={name}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy(fieldId, hint, error)}
                className={fieldClasses(!!error, className)}
                {...props}
            />
        </Field>
    );
}
