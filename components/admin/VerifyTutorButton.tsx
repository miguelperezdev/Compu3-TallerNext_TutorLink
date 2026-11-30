"use client";

import { useActionState } from "react";
import {
    verifyTutorAction,
    type VerifyTutorState
} from "@/app/(app)/admin/tutores/actions";
import { Alert } from "@/components/ui/Alert";
import { SubmitButton } from "@/components/ui/SubmitButton";

const initialState: VerifyTutorState = {};

export function VerifyTutorButton({ tutorId }: { tutorId: string }) {
    const [state, formAction] = useActionState(verifyTutorAction, initialState);

    return (
        <form action={formAction} className="space-y-2">
            <input type="hidden" name="id" value={tutorId} />
            <SubmitButton size="sm" pendingText="Verificando...">
                Verificar tutor
            </SubmitButton>
            {state.error && <Alert tone="danger">{state.error}</Alert>}
            {state.done && <Alert tone="success">Tutor verificado.</Alert>}
        </form>
    );
}
