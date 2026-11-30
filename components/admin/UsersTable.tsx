import type { User } from "@/interfaces/user.interface";
import { UserRow } from "./UserRow";

export function UsersTable({ users, currentUserId }: { users: User[]; currentUserId: string }) {
    return (
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
            <table className="w-full min-w-[48rem] text-left text-sm">
                <thead className="bg-canvas text-xs font-bold uppercase tracking-wider text-ink-muted">
                    <tr>
                        <th className="p-3">Usuario</th>
                        <th className="p-3">Roles</th>
                        <th className="p-3">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((user) => (
                        <UserRow key={user.id} user={user} isSelf={user.id === currentUserId} />
                    ))}
                </tbody>
            </table>
        </div>
    );
}
