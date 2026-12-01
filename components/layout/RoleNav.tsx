"use client";
import { useCurrentUser } from "@/components/providers/AppStoreProvider";
import { navItemsFor } from "@/lib/navigation";
import { NavLinks } from "./NavLinks";

/** Menú según los roles del store de sesión: cada rol ve solo sus opciones. */
export function RoleNav({ variant }: { variant: "sidebar" | "bottom" }) {
    const user = useCurrentUser();
    return <NavLinks items={navItemsFor(user?.roles ?? [])} variant={variant} />;
}
