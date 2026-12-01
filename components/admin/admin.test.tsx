import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { parseSubjectSearchParams } from "@/lib/admin-subjects";
import { makeSubject, makeTutorProfile, makeUser } from "@/test/fixtures";
import { UserRole } from "@/interfaces/user.interface";
import { AdminTutorCard } from "./AdminTutorCard";
import { DeleteSubjectButton } from "./DeleteSubjectButton";
import { RoleCheckboxes } from "./RoleCheckboxes";
import { SubjectFilters } from "./SubjectFilters";
import { SubjectForm } from "./SubjectForm";
import { SubjectsTable } from "./SubjectsTable";
import { UsersTable } from "./UsersTable";
import { VerifyTutorButton } from "./VerifyTutorButton";

vi.mock("@/app/(app)/admin/usuarios/actions", () => ({
    updateUserRolesAction: vi.fn(),
    activateUserAction: vi.fn(),
    deactivateUserAction: vi.fn()
}));
vi.mock("@/app/(app)/admin/materias/actions", () => ({
    saveSubjectAction: vi.fn(),
    deleteSubjectAction: vi.fn()
}));
vi.mock("@/app/(app)/admin/tutores/actions", () => ({ verifyTutorAction: vi.fn() }));

describe("AdminTutorCard", () => {
    it("muestra perfil verificado con enlace público", () => {
        const tutor = makeTutorProfile({ isVerified: true });
        render(<AdminTutorCard tutor={tutor} />);

        expect(screen.getByText("Carlos Tutor")).toBeInTheDocument();
        expect(screen.getByText("Verificado")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Ver perfil público" })).toHaveAttribute(
            "href",
            `/tutores/${tutor.id}`
        );
        expect(screen.queryByRole("button", { name: "Verificar tutor" })).not.toBeInTheDocument();
    });

    it("permite verificar un tutor pendiente", () => {
        render(<AdminTutorCard tutor={makeTutorProfile({ isVerified: false })} />);
        expect(screen.getByText("Pendiente")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Verificar tutor" })).toBeInTheDocument();
    });
});

describe("RoleCheckboxes", () => {
    it("marca los roles actuales y respeta disabled", () => {
        render(<RoleCheckboxes roles={[UserRole.TUTOR]} disabled />);
        expect(screen.getByLabelText("Estudiante")).not.toBeChecked();
        expect(screen.getByLabelText("Tutor")).toBeChecked();
        expect(screen.getByLabelText("Administrador")).not.toBeChecked();
        expect(screen.getByLabelText("Tutor")).toBeDisabled();
    });
});

describe("SubjectFilters", () => {
    it("precarga los filtros y enlaces de limpiar", () => {
        render(
            <SubjectFilters
                values={parseSubjectSearchParams({ q: "cal", university: "Icesi", semester: "1" })}
            />
        );
        expect(screen.getByLabelText("Buscar")).toHaveValue("cal");
        expect(screen.getByLabelText("Universidad")).toHaveValue("Icesi");
        expect(screen.getByLabelText("Semestre")).toHaveValue("1");
        expect(screen.getByRole("link", { name: "Limpiar" })).toHaveAttribute("href", "?");
    });
});

describe("SubjectsTable", () => {
    it("lista materias con editar y eliminar", () => {
        render(<SubjectsTable subjects={[makeSubject({ id: "s1", name: "Cálculo I", university: "Icesi", semester: "1" })]} />);
        expect(screen.getByText("Cálculo I")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Editar" })).toHaveAttribute("href", "/admin/materias?edit=s1");
        expect(screen.getByRole("button", { name: "Eliminar" })).toBeInTheDocument();
    });
});

describe("UsersTable / UserRow", () => {
    it("muestra al usuario actual sin acciones de desactivar", () => {
        const admin = makeUser({ id: "admin-1", fullName: "Admin", roles: [UserRole.ADMIN] });
        render(<UsersTable users={[admin]} currentUserId={admin.id} />);

        expect(screen.getByText("Admin")).toBeInTheDocument();
        expect(screen.getByText("Tu propia cuenta")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Desactivar" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Guardar roles" })).not.toBeInTheDocument();
    });

    it("permite desactivar a otro usuario y marca inactivos", () => {
        const user = makeUser({ id: "u2", fullName: "Luis", isActive: false });
        render(<UsersTable users={[user]} currentUserId="admin-1" />);

        expect(screen.getByText("Inactivo")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Guardar roles" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Activar" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Desactivar" })).not.toBeInTheDocument();
    });
});

describe("formularios y acciones admin", () => {
    it("SubjectForm crea y edita", () => {
        const subject = makeSubject({ name: "Física", university: "Javeriana", semester: "2" });
        const { rerender } = render(<SubjectForm />);
        expect(screen.getByRole("heading", { name: "Nueva materia" })).toBeInTheDocument();
        expect(screen.getByLabelText("Nombre")).toHaveValue("");

        rerender(<SubjectForm subject={subject} />);
        expect(screen.getByRole("heading", { name: "Editar materia" })).toBeInTheDocument();
        expect(screen.getByLabelText("Nombre")).toHaveValue("Física");
        expect(screen.getByLabelText("Universidad")).toHaveValue("Javeriana");
        expect(screen.getByLabelText("Semestre")).toHaveValue("2");
    });

    it("DeleteSubjectButton y VerifyTutorButton envían el id oculto", () => {
        const { container } = render(
            <>
                <DeleteSubjectButton subjectId="s1" />
                <VerifyTutorButton tutorId="t1" />
            </>
        );
        const inputs = within(container).getAllByDisplayValue(/s1|t1/);
        expect(inputs).toHaveLength(2);
        expect(screen.getByRole("button", { name: "Eliminar" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Verificar tutor" })).toBeInTheDocument();
    });

    it("eliminar una materia pide confirmación y se puede cancelar", async () => {
        const user = userEvent.setup();
        render(<DeleteSubjectButton subjectId="s1" />);

        await user.click(screen.getByRole("button", { name: "Eliminar" }));
        expect(screen.getByRole("button", { name: "Sí, eliminar" })).toHaveAttribute("type", "submit");

        await user.click(screen.getByRole("button", { name: "No, volver" }));
        expect(screen.queryByRole("button", { name: "Sí, eliminar" })).not.toBeInTheDocument();
    });

    it("los filtros y el formulario de materia no repiten id (cada etiqueta apunta a su campo)", () => {
        const { container } = render(
            <>
                <SubjectFilters values={parseSubjectSearchParams({})} />
                <SubjectForm />
            </>
        );
        const ids = [...container.querySelectorAll("[id]")].map((element) => element.id);
        expect(new Set(ids).size).toBe(ids.length);
    });
});
