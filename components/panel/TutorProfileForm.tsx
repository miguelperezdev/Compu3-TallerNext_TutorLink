"use client";

import { useActionState } from "react";
import { saveTutorProfileAction, type TutorProfileFormState} from "@/app/(app)/panel/perfil/actions";
import { Input } from "@/components/form-ui/Input";
import { Textarea } from "@/components/form-ui/Textarea";
import { Alert } from "@/components/ui/Alert";
import { Card } from "@/components/ui/Card";
import { SubmitButton } from "@/components/ui/SubmitButton";
import type { Subject } from "@/interfaces/subject.interface";
import type { TutorProfile } from "@/interfaces/tutor.interface";
import { SubjectPicker } from "./SubjectPicker";

const initialState: TutorProfileFormState = {};

export function TutorProfileForm({
    profile,
    subjects
}: {
    profile: TutorProfile | null;
    subjects: Subject[];
}) {
    const [state, formAction] = useActionState(saveTutorProfileAction, initialState);
    const values = state.values ?? {
        bio: profile?.bio ?? "",
        academicHistory: profile?.academicHistory ?? "",
        hourlyRate: profile ? String(profile.hourlyRate) : "",
        university: profile?.university ?? "",
        subjectIds: profile?.subjects.map((s) => s.id) ?? []
    };

    return (
        <form action={formAction} noValidate className="space-y-4">
            {state.done && <Alert tone="success">Perfil guardado correctamente.</Alert>}
            {state.error && <Alert tone="danger">{state.error}</Alert>}

            <Card className="space-y-4">
                <Textarea
                    label="Bio"
                    name="bio"
                    defaultValue={values.bio}
                    hint="Cuéntales a los estudiantes cómo enseñas."
                    error={state.errors?.bio}
                    required
                />
                <Textarea
                    label="Trayectoria académica"
                    name="academicHistory"
                    defaultValue={values.academicHistory}
                    error={state.errors?.academicHistory}
                    required
                />
                <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                        label="Tarifa por hora (COP)"
                        name="hourlyRate"
                        type="number"
                        min={1}
                        step={1}
                        defaultValue={values.hourlyRate}
                        error={state.errors?.hourlyRate}
                        required
                    />
                    <Input
                        label="Universidad"
                        name="university"
                        defaultValue={values.university}
                        error={state.errors?.university}
                        required
                    />
                </div>
                <SubjectPicker
                    subjects={subjects}
                    selected={values.subjectIds}
                    error={state.errors?.subjectIds}
                />
            </Card>

            <div className="flex justify-end">
                <SubmitButton size="lg" pendingText="Guardando perfil...">
                    Guardar perfil
                </SubmitButton>
            </div>
        </form>
    );
}
