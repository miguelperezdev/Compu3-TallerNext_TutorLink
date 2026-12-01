"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isApiError } from "@/lib/api";
import { activateUser, deactivateUser, updateUserRoles } from "@/lib/user-api";
import { ROUTES } from "@/lib/routes";
import { requireRole } from "@/lib/session";
import { UserRole } from "@/interfaces/user.interface";

export type AdminUserState = { error?: string; done?: string };

const VALID_ROLES = Object.values(UserRole);

export async function updateUserRolesAction(_prev: AdminUserState, formData: FormData): Promise<AdminUserState> {
    const session = await requireRole([UserRole.ADMIN], ROUTES.adminUsers);
    const id = String(formData.get("id") ?? "");
    const roles = formData
        .getAll("roles")
        .filter((role): role is UserRole => VALID_ROLES.includes(role as UserRole));

    if (!id) return { error: "Usuario inválido." };
    if (roles.length === 0) return { error: "Selecciona al menos un rol." };

    try {
        await updateUserRoles(session.token, id, roles);
        revalidatePath(ROUTES.adminUsers);
        return { done: "Roles actualizados." };
    } catch (error) {
        if (isApiError(error)) {
            if (error.status === 401) {
                redirect(`${ROUTES.sessionExpired}?from=${encodeURIComponent(ROUTES.adminUsers)}`);
            }
            if (error.status === 400) return { error: error.message };
            if (error.status === 403) return { error: "No tienes permiso para cambiar roles." };
            if (error.status === 404) return { error: "El usuario ya no existe." };
        }
        return { error: "No pudimos conectar con el servidor." };
    }
}

export async function deactivateUserAction(
    _prev: AdminUserState,
    formData: FormData
): Promise<AdminUserState> {
    const session = await requireRole([UserRole.ADMIN], ROUTES.adminUsers);
    const id = String(formData.get("id") ?? "");

    if (!id) return { error: "Usuario inválido." };

    try {
        await deactivateUser(session.token, id);
        revalidatePath(ROUTES.adminUsers);
        return { done: "Usuario desactivado." };
    } catch (error) {
        if (isApiError(error)) {
            if (error.status === 401) {
                redirect(`${ROUTES.sessionExpired}?from=${encodeURIComponent(ROUTES.adminUsers)}`);
            }
            if (error.status === 400) return { error: error.message };
            if (error.status === 403) return { error: "No tienes permiso para desactivar usuarios." };
            if (error.status === 404) return { error: "El usuario ya no existe." };
        }
        return { error: "No pudimos conectar con el servidor." };
    }
}

export async function activateUserAction(
    _prev: AdminUserState,
    formData: FormData
): Promise<AdminUserState> {
    const session = await requireRole([UserRole.ADMIN], ROUTES.adminUsers);
    const id = String(formData.get("id") ?? "");

    if (!id) return { error: "Usuario inválido." };

    try {
        await activateUser(session.token, id);
        revalidatePath(ROUTES.adminUsers);
        return { done: "Usuario activado." };
    } catch (error) {
        if (isApiError(error)) {
            if (error.status === 401) {
                redirect(`${ROUTES.sessionExpired}?from=${encodeURIComponent(ROUTES.adminUsers)}`);
            }
            if (error.status === 400) return { error: error.message };
            if (error.status === 403) return { error: "No tienes permiso para activar usuarios." };
            if (error.status === 404) return { error: "El usuario ya no existe." };
        }
        return { error: "No pudimos conectar con el servidor." };
    }
}
