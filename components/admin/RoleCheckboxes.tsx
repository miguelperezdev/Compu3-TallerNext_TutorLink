import type { UserRole } from "@/interfaces/user.interface";

const ROLE_LABELS: Record<UserRole, string> = {
    student: "Estudiante",
    tutor: "Tutor",
    admin: "Administrador"
};

export function RoleCheckboxes({roles, disabled}: {
    roles: UserRole[];
    disabled?: boolean;
}) {
    return (
        <fieldset className="flex flex-wrap gap-3">
            <legend className="sr-only">Roles</legend>
            {(Object.keys(ROLE_LABELS) as UserRole[]).map((role) => (
                <label key={role} className="flex items-center gap-1.5 text-sm">
                    <input
                        type="checkbox"
                        name="roles"
                        value={role}
                        defaultChecked={roles.includes(role)}
                        disabled={disabled}
                    />
                    {ROLE_LABELS[role]}
                </label>
            ))}
        </fieldset>
    );
}
