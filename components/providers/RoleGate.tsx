"use client";
import { Suspense, type ReactNode } from "react";
import type { UserRole } from "@/interfaces/user.interface";
import { useHasRole } from "./AppStoreProvider";

type Props = { roles: UserRole[]; children: ReactNode; fallback?: ReactNode };

function Gate({ roles, children, fallback = null }: Props) {
    return <>{useHasRole(roles) ? children : fallback}</>;
}

/**
 * Muestra u oculta interfaz según el rol, leyendo el store de sesión.
 * Es solo presentación: el acceso real lo controlan <Protected>, las Server Actions y el backend.
 */
export function RoleGate(props: Props) {
    return (
        <Suspense>
            <Gate {...props} />
        </Suspense>
    );
}
