import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { makeBooking, makeSubject, makeTutorProfile, makeUser } from "@/test/fixtures";
import { NoTutorProfile } from "./NoTutorProfile";
import { RecentReviews } from "./RecentReviews";
import { StatCard } from "./StatCard";
import { SubjectPicker } from "./SubjectPicker";
import { TutorProfileForm } from "./TutorProfileForm";
import { UpcomingSessionCard } from "./UpcomingSessionCard";

vi.mock("@/app/(app)/panel/perfil/actions", () => ({ saveTutorProfileAction: vi.fn() }));

const review = {
    id: "r1",
    rating: 5,
    comment: "Excelente",
    student: makeUser(),
    tutorProfile: makeTutorProfile(),
    createdAt: "2026-12-01T12:00:00.000Z"
};

describe("StatCard", () => {
    it("muestra label, valor e icono", () => {
        render(<StatCard label="Pendientes" value={3} icon={<span>icono</span>} />);
        expect(screen.getByText("Pendientes")).toBeInTheDocument();
        expect(screen.getByText("3")).toBeInTheDocument();
        expect(screen.getByText("icono")).toBeInTheDocument();
    });

    it("no renderiza icono si no se pasa", () => {
        const { container } = render(<StatCard label="Promedio" value="—" />);
        expect(container.querySelector(".text-2xl.text-brand-600")).toBeNull();
    });
});

describe("SubjectPicker", () => {
    it("agrupa materias por universidad y semestre", () => {
        render(
            <SubjectPicker
                subjects={[
                    makeSubject({ id: "s1", name: "Cálculo", university: "Icesi", semester: "1" }),
                    makeSubject({ id: "s2", name: "Física", university: "Icesi", semester: "2" })
                ]}
                selected={["s1"]}
            />
        );
        expect(screen.getByText("Icesi · Semestre 1")).toBeInTheDocument();
        expect(screen.getByText("Icesi · Semestre 2")).toBeInTheDocument();
        expect(screen.getByLabelText("Cálculo")).toBeChecked();
        expect(screen.getByLabelText("Física")).not.toBeChecked();
    });

    it("muestra vacío y error", () => {
        render(<SubjectPicker subjects={[]} selected={[]} error="Elige una materia" />);
        expect(screen.getByText("No hay materias disponibles.")).toBeInTheDocument();
        expect(screen.getByRole("alert")).toHaveTextContent("Elige una materia");
    });
});

describe("RecentReviews", () => {
    it("muestra vacío sin reseñas", () => {
        render(<RecentReviews reviews={[]} />);
        expect(screen.getByText("Aún no tienes reseñas")).toBeInTheDocument();
    });

    it("lista las reseñas recibidas", () => {
        render(<RecentReviews reviews={[review]} />);
        expect(screen.getByText("Ana Estudiante")).toBeInTheDocument();
        expect(screen.getByText(/excelente/i)).toBeInTheDocument();
    });
});

describe("UpcomingSessionCard", () => {
    it("muestra vacío si no hay próxima sesión", () => {
        render(<UpcomingSessionCard booking={undefined} viewerId="u1" />);
        expect(screen.getByText("No tienes sesiones próximas")).toBeInTheDocument();
    });

    it("delega en BookingSummaryCard cuando hay reserva", () => {
        const booking = makeBooking();
        render(<UpcomingSessionCard booking={booking} viewerId={booking.student.id} />);
        expect(screen.getByText("Carlos Tutor")).toBeInTheDocument();
    });
});

describe("NoTutorProfile", () => {
    it("invita a crear el perfil", () => {
        render(<NoTutorProfile />);
        expect(screen.getByRole("link", { name: "Crear mi perfil" })).toHaveAttribute("href", "/panel/perfil");
    });
});

describe("TutorProfileForm", () => {
    it("precarga los datos del perfil y las materias", () => {
        const profile = makeTutorProfile();
        render(<TutorProfileForm profile={profile} subjects={profile.subjects} />);

        expect(screen.getByLabelText("Bio")).toHaveValue(profile.bio);
        expect(screen.getByLabelText("Trayectoria académica")).toHaveValue(profile.academicHistory);
        expect(screen.getByLabelText("Tarifa por hora (COP)")).toHaveValue(profile.hourlyRate);
        expect(screen.getByLabelText("Universidad")).toHaveValue(profile.university);
        expect(screen.getByLabelText("Cálculo I")).toBeChecked();
        expect(screen.getByRole("button", { name: "Guardar perfil" })).toBeInTheDocument();
    });

    it("renderiza vacío cuando no hay perfil", () => {
        render(<TutorProfileForm profile={null} subjects={[makeSubject()]} />);
        expect(screen.getByLabelText("Bio")).toHaveValue("");
        expect(screen.getByLabelText("Cálculo I")).not.toBeChecked();
    });
});
