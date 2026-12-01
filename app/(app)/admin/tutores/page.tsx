import type { Metadata } from "next";
import { AdminTutorCard } from "@/components/admin/AdminTutorCard";
import { Protected } from "@/components/layout/Protected";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { UserRole } from "@/interfaces/user.interface";
import { handleApiError } from "@/lib/api-guard";
import { ROUTES } from "@/lib/routes";
import type { Session } from "@/lib/session";
import { getTutorsUncached } from "@/lib/tutor-api";

export const metadata: Metadata = { title: "Verificación de tutores" };

async function TutorsContent({ session }: { session: Session }) {
    const tutors = await getTutorsUncached(session.token, { verified: false, limit: 200 }).catch((error) =>
        handleApiError(error, ROUTES.adminTutors)
    );
    const pending = tutors.filter((tutor) => !tutor.isVerified);

    return (
        <>
            <PageHeader
                title="Verificación de tutores"
                description="Revisa los perfiles pendientes y verifícalos cuando corresponda."
            />
            {pending.length === 0 ? (
                <EmptyState
                    title="No hay tutores pendientes"
                    description="Todos los perfiles están verificados."
                />
            ) : (
                <ul className="grid gap-4 md:grid-cols-2">
                    {pending.map((tutor) => (
                        <li key={tutor.id}>
                            <AdminTutorCard tutor={tutor} />
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}

export default function AdminTutorsPage() {
    return (
        <Protected
            from={ROUTES.adminTutors}
            roles={[UserRole.ADMIN]}
            fallback={<Skeleton className="h-96" />}
        >
            {(session) => <TutorsContent session={session} />}
        </Protected>
    );
}
