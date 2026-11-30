import type { Metadata } from "next";
import { UsersTable } from "@/components/admin/UsersTable";
import { Protected } from "@/components/layout/Protected";
import { PageHeader } from "@/components/ui/PageHeader";
import { Paginator } from "@/components/ui/Paginator";
import { Skeleton } from "@/components/ui/Skeleton";
import { UserRole } from "@/interfaces/user.interface";
import { USERS_FETCH_LIMIT, USERS_PAGE_SIZE } from "@/lib/admin-users";
import { handleApiError } from "@/lib/api-guard";
import { paginate, readPositiveInt } from "@/lib/pagination";
import { ROUTES } from "@/lib/routes";
import type { Session } from "@/lib/session";
import { getUsers } from "@/lib/user-api";

export const metadata: Metadata = { title: "Usuarios" };

async function UsersContent({session, searchParams}: { session: Session } & Pick<PageProps<"/admin/usuarios">, "searchParams">) {
    const params = await searchParams;
    const page = readPositiveInt(params.page, 1);

    const users = await getUsers(session.token, { limit: USERS_FETCH_LIMIT }).catch((error) =>
        handleApiError(error, ROUTES.adminUsers)
    );

    const { items, current, totalPages, total } = paginate(users, page, USERS_PAGE_SIZE);

    return (
        <>
            <PageHeader
                title="Usuarios"
                description={`${total} cuentas registradas. Administra roles y estado.`}
            />
            <UsersTable users={items} currentUserId={session.user.id} />
            <div className="mt-6 flex justify-center">
                <Paginator basePath={ROUTES.adminUsers} page={current} totalPages={totalPages} />
            </div>
        </>
    );
}

export default function AdminUsersPage({searchParams}: PageProps<"/admin/usuarios">) {
    return (
        <Protected
            from={ROUTES.adminUsers}
            roles={[UserRole.ADMIN]}
            fallback={<Skeleton className="h-96" />}
        >
            {(session) => <UsersContent session={session} searchParams={searchParams} />}
        </Protected>
    );
}
