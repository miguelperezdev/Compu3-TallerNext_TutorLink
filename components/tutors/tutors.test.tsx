import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { makeSubject, makeTutorProfile } from "@/test/fixtures";
import { parseTutorSearchParams } from "@/lib/tutor-search";
import { SubjectChips } from "./SubjectChips";
import { TutorCard, TutorGrid } from "./TutorCard";
import { TutorFilters } from "./TutorFilters";
import { VerifiedBadge } from "./VerifiedBadge";

vi.mock("./TutorRating", () => ({ TutorRating: () => <span>4.8 (12)</span> }));

describe("SubjectChips", () => {
    it("muestra el máximo y el resto como +N", () => {
        const subjects = Array.from({ length: 5 }, (_, i) => makeSubject({ id: `s${i}`, name: `Materia ${i}` }));
        render(<SubjectChips subjects={subjects} max={3} />);
        expect(screen.getByText("Materia 0")).toBeInTheDocument();
        expect(screen.getByText("Materia 2")).toBeInTheDocument();
        expect(screen.queryByText("Materia 3")).not.toBeInTheDocument();
        expect(screen.getByText("+2")).toBeInTheDocument();
    });

    it("no muestra +N si caben todas", () => {
        render(<SubjectChips subjects={[makeSubject()]} />);
        expect(screen.queryByText(/^\+\d/)).not.toBeInTheDocument();
    });
});

describe("VerifiedBadge", () => {
    it("muestra el estado verificado", () => {
        render(<VerifiedBadge />);
        expect(screen.getByText("Verificado")).toBeInTheDocument();
    });
});

describe("TutorCard", () => {
    it("muestra datos, materias, rating, tarifa y enlaces al perfil", () => {
        const tutor = makeTutorProfile();
        render(<TutorCard tutor={tutor} />);

        expect(screen.getByRole("link", { name: "Carlos Tutor" })).toHaveAttribute("href", `/tutores/${tutor.id}`);
        expect(screen.getByText("Icesi")).toBeInTheDocument();
        expect(screen.getByText("Cálculo I")).toBeInTheDocument();
        expect(screen.getByText("4.8 (12)")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Ver perfil" })).toHaveAttribute("href", `/tutores/${tutor.id}`);
    });

    it("oculta el badge de verificado si no lo está", () => {
        render(<TutorCard tutor={makeTutorProfile({ isVerified: false })} />);
        expect(screen.queryByText("Verificado")).not.toBeInTheDocument();
    });

    it("TutorGrid renderiza una tarjeta por tutor", () => {
        render(<TutorGrid tutors={[makeTutorProfile(), makeTutorProfile({ id: "t2" })]} />);
        expect(screen.getAllByRole("link", { name: "Ver perfil" })).toHaveLength(2);
    });
});

describe("TutorFilters", () => {
    it("incluye búsqueda, selects, tarifa, orden y verificados", () => {
        render(
            <TutorFilters
                subjects={[
                    makeSubject({ id: "s1", name: "Cálculo", university: "Icesi" }),
                    makeSubject({ id: "s2", name: "Física", university: "Javeriana" })
                ]}
                values={parseTutorSearchParams({ q: "ana", university: "Icesi", sort: "name", verified: "true" })}
            />
        );

        expect(screen.getByLabelText("Buscar por materia, tutor o universidad")).toHaveValue("ana");
        const subject = screen.getByLabelText("Materia");
        expect(within(subject).getByRole("option", { name: "Cálculo · Icesi" })).toBeInTheDocument();
        expect(screen.getByLabelText("Universidad")).toHaveValue("Icesi");
        expect(screen.getByLabelText("Solo tutores verificados")).toBeChecked();
        expect(screen.getByLabelText("Ordenar por")).toHaveValue("name");
        expect(screen.getByRole("link", { name: "Limpiar" })).toHaveAttribute("href", "/tutores");
    });
});
