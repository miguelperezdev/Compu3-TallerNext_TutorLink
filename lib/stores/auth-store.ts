import { createStore } from "zustand/vanilla";
import type { SessionUser, UserRole } from "@/interfaces/user.interface";
import { hasRole } from "@/lib/roles";

/**
 * Estado de autenticación y autorización de la app (fuente única en el cliente).
 * La verdad sigue estando en el servidor (cookies httpOnly + backend): el token NUNCA llega aquí.
 */
export type AuthState = {
    /** "loading" hasta que llega el usuario que resolvió el servidor. */
    status: "loading" | "ready";
    user: SessionUser | null;
};

export type AuthActions = {
    setUser: (user: SessionUser | null) => void;
};

export type AuthStore = AuthState & AuthActions;

// Se crea un store por árbol de React (no un singleton): así el servidor no comparte datos entre usuarios.
export function createAuthStore() {
    return createStore<AuthStore>()((set) => ({
        status: "loading",
        user: null,
        setUser: (user) => set({ status: "ready", user })
    }));
}

export function userHasRole(user: SessionUser | null, allowed: UserRole[]) {
    return user !== null && hasRole(user.roles, allowed);
}
