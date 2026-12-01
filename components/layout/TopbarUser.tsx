"use client";
import { useCurrentUser } from "@/components/providers/AppStoreProvider";
import { Avatar } from "@/components/ui/Avatar";
import { LogoutButton } from "./LogoutButton";

export function TopbarUser() {
    const user = useCurrentUser();
    if (!user) return null;
    return (
        <div className="flex items-center gap-3">
            <Avatar name={user.fullName} size="sm" />
            <LogoutButton className="text-ink-soft hover:text-ink" label="Salir" />
        </div>
    );
}
