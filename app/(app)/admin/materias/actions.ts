"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { isApiError } from "@/lib/api";
import { createSubject, deleteSubject, updateSubject } from "@/lib/subject-api";
import { ROUTES } from "@/lib/routes";
import { requireRole } from "@/lib/session";
import { UserRole } from "@/interfaces/user.interface";

export type SubjectFormState = {
    error?: string;
    errors?: Partial<Record<"name" | "university" | "semester", string>>;
    values?: { name: string; university: string; semester: string };
    done?: boolean;
};

export async function saveSubjectAction(_prev: SubjectFormState, formData: FormData): Promise<SubjectFormState> {
    const session = await requireRole([UserRole.ADMIN], ROUTES.adminSubjects);

    const id = String(formData.get("id") ?? "");
    const values = {
        name: String(formData.get("name") ?? "").trim(),
        university: String(formData.get("university") ?? "").trim(),
        semester: String(formData.get("semester") ?? "").trim()
    };

    const errors: NonNullable<SubjectFormState["errors"]> = {};
    if (values.name.length < 2) errors.name = "El nombre debe tener al menos 2 caracteres.";
    if (values.university.length < 2) errors.university = "La universidad debe tener al menos 2 caracteres.";
    if (values.semester.length < 1) errors.semester = "El semestre es obligatorio.";
    if (Object.keys(errors).length > 0) return { errors, values };

    try {
        if (id) {
            await updateSubject(session.token, id, values);
            updateTag(`subject-${id}`);
        } else {
            await createSubject(session.token, values);
        }
    } catch (error) {
        if (isApiError(error)) {
            if (error.status === 401) {
                redirect(`${ROUTES.sessionExpired}?from=${encodeURIComponent(ROUTES.adminSubjects)}`);
            }
            if (error.status === 409) {
                return { error: "Ya existe una materia con ese nombre en esa universidad y semestre.", values };
            }
            if (error.status === 403) return { error: "No tienes permiso para modificar materias.", values };
            if (error.status === 400) return { error: error.message, values };
        }
        return { error: "No pudimos conectar con el servidor.", values };
    }

    updateTag("subjects");
    revalidatePath(ROUTES.adminSubjects);
    // Al editar hay que salir del modo edición (?edit=): la confirmación viaja en la URL.
    if (id) redirect(`${ROUTES.adminSubjects}?saved=1`);
    return { done: true };
}

export type DeleteSubjectState = { error?: string; done?: boolean };

export async function deleteSubjectAction(_prev: DeleteSubjectState, formData: FormData): Promise<DeleteSubjectState> {
    const session = await requireRole([UserRole.ADMIN], ROUTES.adminSubjects);
    const id = String(formData.get("id") ?? "");
    if (!id) return { error: "Materia inválida." };

    try {
        await deleteSubject(session.token, id);
        updateTag("subjects");
        updateTag(`subject-${id}`);
        revalidatePath(ROUTES.adminSubjects);
        return { done: true };
    } catch (error) {
        if (isApiError(error)) {
            if (error.status === 401) {
                redirect(`${ROUTES.sessionExpired}?from=${encodeURIComponent(ROUTES.adminSubjects)}`);
            }
            if (error.status === 404) return { error: "La materia ya no existe." };
            if (error.status === 403) return { error: "No tienes permiso para eliminar materias." };
        }
        return {
            error: "No se pudo eliminar. Puede que la materia tenga reservas asociadas."
        };
    }
}
