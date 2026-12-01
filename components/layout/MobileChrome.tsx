import Link from "next/link";
import { Suspense } from "react";
import { Brand } from "@/components/Brand";
import { ROUTES } from "@/lib/routes";
import { RoleNav } from "./RoleNav";
import { TopbarUser } from "./TopbarUser";

/** Barra superior móvil (< lg). */
export function MobileTopbar() {
    return (
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface/90 px-4 backdrop-blur lg:hidden">
            <Link href={ROUTES.home} className="text-lg">
                <Brand />
            </Link>
            <Suspense>
                <TopbarUser />
            </Suspense>
        </header>
    );
}

/** Barra de pestañas inferior móvil, como en el prototipo. */
export function BottomNav() {
    return (
        <nav
            aria-label="Principal"
            className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        >
            <Suspense>
                <RoleNav variant="bottom" />
            </Suspense>
        </nav>
    );
}
