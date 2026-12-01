"use client";

import { useActionState, useState } from "react";
import {deleteSubjectAction, type DeleteSubjectState} from "@/app/(app)/admin/materias/actions";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";

const initialState: DeleteSubjectState = {};

/** Eliminar pide confirmación en la misma fila (sin window.confirm). */
export function DeleteSubjectButton({ subjectId }: { subjectId: string }) {
    const [state, formAction, pending] = useActionState(deleteSubjectAction, initialState);
    const [confirming, setConfirming] = useState(false);

    return (
        <form action={formAction} className="space-y-2">
            <input type="hidden" name="id" value={subjectId} />
            {confirming ? (
                <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-ink">¿Eliminar esta materia?</p>
                    <Button type="submit" size="sm" variant="danger" disabled={pending}>
                        {pending ? "Eliminando..." : "Sí, eliminar"}
                    </Button>
                    <Button size="sm" variant="secondary" disabled={pending} onClick={() => setConfirming(false)}>
                        No, volver
                    </Button>
                </div>
            ) : (
                <Button size="sm" variant="danger" onClick={() => setConfirming(true)}>
                    Eliminar
                </Button>
            )}
            {state.error && <Alert tone="danger">{state.error}</Alert>}
        </form>
    );
}
