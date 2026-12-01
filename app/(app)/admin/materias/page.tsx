import type { Metadata } from "next";
import { SubjectFilters } from "@/components/admin/SubjectFilters";
import { SubjectForm } from "@/components/admin/SubjectForm";
import { SubjectsTable } from "@/components/admin/SubjectsTable";
import { Protected } from "@/components/layout/Protected";
import { Alert } from "@/components/ui/Alert";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Paginator } from "@/components/ui/Paginator";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Subject } from "@/interfaces/subject.interface";
import { UserRole } from "@/interfaces/user.interface";
import { SUBJECTS_FETCH_LIMIT, SUBJECTS_PAGE_SIZE, parseSubjectSearchParams} from "@/lib/admin-subjects";
import { handleApiError } from "@/lib/api-guard";
import { paginate, readParam } from "@/lib/pagination";
import { ROUTES } from "@/lib/routes";
import type { Session } from "@/lib/session";
import { getSubjectUncached, getSubjectsUncached } from "@/lib/subject-api";

export const metadata: Metadata = { title: "Materias" };

async function SubjectsContent({session, searchParams}: { session: Session } & Pick<PageProps<"/admin/materias">, "searchParams">) {
    const params = await searchParams;
    const filters = parseSubjectSearchParams(params);
    const editId = readParam(params.edit);

    let subjects: Subject[] = [];
    let editing: Subject | null = null;
    try {
        subjects = await getSubjectsUncached(session.token, {
            limit: SUBJECTS_FETCH_LIMIT,
            search: filters.q || undefined,
            university: filters.university || undefined,
            semester: filters.semester || undefined
        });
        if (editId) editing = await getSubjectUncached(session.token, editId);
    } catch (error) {
        handleApiError(error, ROUTES.adminSubjects);
    }

    const { items, current, totalPages } = paginate(subjects, filters.page, SUBJECTS_PAGE_SIZE);

    return (
        <>
            <PageHeader title="Materias" description="Catálogo curado de materias." />
            {readParam(params.saved) && (
                <Alert tone="success" className="mb-6">Cambios guardados en la materia.</Alert>
            )}
            <SubjectFilters values={filters} />
            <SubjectForm key={editing?.id ?? "new"} subject={editing} />

            {items.length === 0 ? (
                <EmptyState title="No hay materias" description="Crea la primera materia del catálogo." />
            ) : (
                <>
                    <SubjectsTable subjects={items} />
                    <div className="mt-6 flex justify-center">
                        <Paginator
                            basePath={ROUTES.adminSubjects}
                            page={current}
                            totalPages={totalPages}
                            params={{ q: filters.q, university: filters.university, semester: filters.semester }}
                        />
                    </div>
                </>
            )}
        </>
    );
}

export default function AdminSubjectsPage({ searchParams }: PageProps<"/admin/materias">) {
    return (
        <Protected
            from={ROUTES.adminSubjects}
            roles={[UserRole.ADMIN]}
            fallback={<Skeleton className="h-96" />}
        >
            {(session) => <SubjectsContent session={session} searchParams={searchParams} />}
        </Protected>
    );
}
