"use client";

import { useActionState } from "react";
import {
    activateUserAction,
    deactivateUserAction,
    updateUserRolesAction,
    type AdminUserState
} from "@/app/(app)/admin/usuarios/actions";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { User } from "@/interfaces/user.interface";
import { RoleCheckboxes } from "./RoleCheckboxes";

const initialState: AdminUserState = {};

export function UserRow({ user, isSelf }: { user: User; isSelf: boolean }) {
    const [rolesState, rolesAction, rolesPending] = useActionState(
        updateUserRolesAction,
        initialState
    );
    const [deactivateState, deactivateAction, deactivatePending] = useActionState(
        deactivateUserAction,
        initialState
    );
    const [activateState, activateAction, activatePending] = useActionState(
        activateUserAction,
        initialState
    );

    return (
        <tr className="border-t border-line align-top">
            <td className="p-3">
                <p className="font-semibold">{user.fullName}</p>
                <p className="text-sm text-ink-soft">{user.email}</p>
                {!user.isActive && <Badge tone="danger">Inactivo</Badge>}
            </td>
            <td className="p-3">
                <form action={rolesAction} className="space-y-2">
                    <input type="hidden" name="id" value={user.id} />
                    <RoleCheckboxes roles={user.roles} disabled={isSelf} />
                    {!isSelf && (
                        <Button type="submit" size="sm" disabled={rolesPending}>
                            {rolesPending ? "Guardando..." : "Guardar roles"}
                        </Button>
                    )}
                    {rolesState.error && <Alert tone="danger">{rolesState.error}</Alert>}
                    {rolesState.done && <Alert tone="success">{rolesState.done}</Alert>}
                </form>
            </td>
            <td className="p-3">
                {isSelf ? (
                    <span className="text-sm text-ink-muted">Tu propia cuenta</span>
                ) : user.isActive ? (
                    <form action={deactivateAction}>
                        <input type="hidden" name="id" value={user.id} />
                        <Button type="submit" size="sm" variant="danger" disabled={deactivatePending}>
                            {deactivatePending ? "Desactivando..." : "Desactivar"}
                        </Button>
                        {deactivateState.error && <Alert tone="danger">{deactivateState.error}</Alert>}
                    </form>
                ) : (
                    <form action={activateAction}>
                        <input type="hidden" name="id" value={user.id} />
                        <Button type="submit" size="sm" variant="success" disabled={activatePending}>
                            {activatePending ? "Activando..." : "Activar"}
                        </Button>
                        {activateState.error && <Alert tone="danger">{activateState.error}</Alert>}
                    </form>
                )}
            </td>
        </tr>
    );
}
