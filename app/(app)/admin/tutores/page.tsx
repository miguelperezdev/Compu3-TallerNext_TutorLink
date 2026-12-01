import type { Metadata } from "next";
import { AdminTutorCard } from "@/components/admin/AdminTutorCard";
import { Protected } from "@/components/layout/Protected";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Paginator } from "@/components/ui/Paginator";
import { Skeleton } from "@/components/ui/Skeleton";
import { UserRole } from "@/interfaces/user.interface";
import { handleApiError } from "@/lib/api-guard";
import { PENDING_TUTORS_PAGE_SIZE, paginate, readPositiveInt } from "@/lib/pagination";
import { ROUTES } from "@/lib/routes";
import type { Session } from "@/lib/session";
import { getTutorsUncached } from "@/lib/tutor-api";

export const metadata: Metadata = { title: "Verificación de tutores" };

async function TutorsContent({ session, searchParams }: { session: Session } & Pick<PageProps<"/admin/tutores">, "searchParams">) {
    const page = readPositiveInt((await searchParams).page, 1);
    const tutors = await getTutorsUncached(session.token, { verified: false, limit: 200 }).catch((error) =>
        handleApiError(error, ROUTES.adminTutors)
    );
    const pending = tutors.filter((tutor) => !tutor.isVerified);
    const { items, current, totalPages } = paginate(pending, page, PENDING_TUTORS_PAGE_SIZE);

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
                    {items.map((tutor) => (
                        <li key={tutor.id}>
                            <AdminTutorCard tutor={tutor} />
                        </li>
                    ))}
                </ul>
            )}
            <div className="mt-6 flex justify-center">
                <Paginator basePath={ROUTES.adminTutors} page={current} totalPages={totalPages} />
            </div>
        </>
    );
}

export default function AdminTutorsPage({ searchParams }: PageProps<"/admin/tutores">) {
    return (
        <Protected
            from={ROUTES.adminTutors}
            roles={[UserRole.ADMIN]}
            fallback={<Skeleton className="h-96" />}
        >
            {(session) => <TutorsContent session={session} searchParams={searchParams} />}
        </Protected>
    );
}
