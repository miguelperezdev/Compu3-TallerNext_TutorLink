"use client";
import { createContext, use, useContext, useEffect, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import type { SessionUser, UserRole } from "@/interfaces/user.interface";
import { createAuthStore, userHasRole } from "@/lib/stores/auth-store";
import { createBookingsStore, type BookingsStore } from "@/lib/stores/bookings-store";

type AppStores = {
    auth: ReturnType<typeof createAuthStore>;
    bookings: ReturnType<typeof createBookingsStore>;
    userPromise: Promise<SessionUser | null>;
};

const AppStoreContext = createContext<AppStores | null>(null);

/**
 * Context API + Zustand: el Context entrega los stores y Zustand maneja las suscripciones.
 *
 * Recibe la PROMESA del usuario (no el usuario) para que el layout no tenga que esperar las cookies:
 * el shell se sigue pre-renderizando y solo se suspende lo que depende de la sesión.
 */
export function AppStoreProvider({
    userPromise,
    children
}: {
    userPromise: Promise<SessionUser | null>;
    children: ReactNode;
}) {
    const [stores] = useState(() => ({ auth: createAuthStore(), bookings: createBookingsStore() }));

    useEffect(() => {
        let active = true;
        userPromise.then((user) => {
            if (active) stores.auth.getState().setUser(user);
        });
        return () => {
            active = false;
        };
    }, [userPromise, stores]);

    return <AppStoreContext value={{ ...stores, userPromise }}>{children}</AppStoreContext>;
}

function useAppStores() {
    const stores = useContext(AppStoreContext);
    if (!stores) throw new Error("Falta <AppStoreProvider> por encima de este componente.");
    return stores;
}

/** Usuario en sesión. Suspende hasta que el servidor lo entrega: úsalo dentro de <Suspense>. */
export function useCurrentUser(): SessionUser | null {
    const { auth, userPromise } = useAppStores();
    const status = useStore(auth, (state) => state.status);
    const user = useStore(auth, (state) => state.user);
    return status === "ready" ? user : use(userPromise);
}

export function useHasRole(roles: UserRole[]) {
    return userHasRole(useCurrentUser(), roles);
}

export function useBookingsStore<T>(selector: (state: BookingsStore) => T): T {
    return useStore(useAppStores().bookings, selector);
}

/** API del store de reservas, o null fuera del provider (componentes usados de forma aislada). */
export function useOptionalBookingsApi() {
    return useContext(AppStoreContext)?.bookings ?? null;
}
