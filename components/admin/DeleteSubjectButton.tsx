"use client";

import { useActionState } from "react";
import {deleteSubjectAction, type DeleteSubjectState} from "@/app/(app)/admin/materias/actions";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";

const initialState: DeleteSubjectState = {};

export function DeleteSubjectButton({ subjectId }: { subjectId: string }) {
    const [state, formAction, pending] = useActionState(deleteSubjectAction, initialState);

    return (
        <form action={formAction} className="space-y-2">
            <input type="hidden" name="id" value={subjectId} />
            <Button type="submit" size="sm" variant="danger" disabled={pending}>
                {pending ? "Eliminando..." : "Eliminar"}
            </Button>
            {state.error && <Alert tone="danger">{state.error}</Alert>}
        </form>
    );
}
