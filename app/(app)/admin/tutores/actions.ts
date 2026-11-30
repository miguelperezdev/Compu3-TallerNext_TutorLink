"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { isApiError } from "@/lib/api";
import { verifyTutor } from "@/lib/tutor-api";
import { ROUTES } from "@/lib/routes";
import { requireRole } from "@/lib/session";
import { UserRole } from "@/interfaces/user.interface";

export type VerifyTutorState = { error?: string; done?: boolean };

export async function verifyTutorAction(_prev: VerifyTutorState, formData: FormData): Promise<VerifyTutorState> {
    const session = await requireRole([UserRole.ADMIN], ROUTES.adminTutors);
    const id = String(formData.get("id") ?? "");
    if (!id) return { error: "Tutor inválido." };

    try {
        const tutor = await verifyTutor(session.token, id);
        updateTag("tutors");
        updateTag(`tutor-${tutor.id}`);
        revalidatePath(ROUTES.adminTutors);
        return { done: true };
    } catch (error) {
        if (isApiError(error)) {
            if (error.status === 401) {
                redirect(`${ROUTES.sessionExpired}?from=${encodeURIComponent(ROUTES.adminTutors)}`);
            }
            if (error.status === 403) return { error: "No tienes permiso para verificar tutores." };
            if (error.status === 404) return { error: "El tutor ya no existe." };
        }
        return { error: "No pudimos conectar con el servidor." };
    }
}
