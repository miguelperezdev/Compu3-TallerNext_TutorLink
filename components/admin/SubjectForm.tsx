"use client";

import { useActionState } from "react";
import {saveSubjectAction, type SubjectFormState} from "@/app/(app)/admin/materias/actions";
import { Input } from "@/components/form-ui/Input";
import { Alert } from "@/components/ui/Alert";
import { Card } from "@/components/ui/Card";
import { SubmitButton } from "@/components/ui/SubmitButton";
import type { Subject } from "@/interfaces/subject.interface";

const initialState: SubjectFormState = {};

export function SubjectForm({ subject }: { subject?: Subject | null }) {
    const [state, formAction] = useActionState(saveSubjectAction, initialState);
    const values = state.values ?? {
        name: subject?.name ?? "",
        university: subject?.university ?? "",
        semester: subject?.semester ?? ""
    };

    return (
        <Card className="mb-6">
            <h2 className="mb-4 text-lg font-bold">
                {subject ? "Editar materia" : "Nueva materia"}
            </h2>
            <form action={formAction} noValidate className="space-y-4">
                <input type="hidden" name="id" value={subject?.id ?? ""} />
                {state.done && <Alert tone="success">Materia guardada.</Alert>}
                {state.error && <Alert tone="danger">{state.error}</Alert>}
                <div className="grid gap-4 md:grid-cols-3">
                    <Input label="Nombre" name="name" defaultValue={values.name} error={state.errors?.name} required />
                    <Input label="Universidad" name="university" defaultValue={values.university} error={state.errors?.university} required />
                    <Input label="Semestre" name="semester" defaultValue={values.semester} error={state.errors?.semester} required />
                </div>
                <div className="flex justify-end">
                    <SubmitButton pendingText="Guardando...">Guardar materia</SubmitButton>
                </div>
            </form>
        </Card>
    );
}
