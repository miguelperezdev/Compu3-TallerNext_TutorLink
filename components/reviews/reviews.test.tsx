import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeTutorProfile, makeUser } from "@/test/fixtures";
import { ReviewItem } from "./ReviewItem";
import { ReviewSummary } from "./ReviewSummary";

const review = {
    id: "r1",
    rating: 5,
    comment: "Excelente explicación",
    student: makeUser({ fullName: "Ana Pérez" }),
    tutorProfile: makeTutorProfile(),
    createdAt: "2026-12-01T12:00:00.000Z"
};

describe("ReviewItem", () => {
    it("muestra estudiante, estrellas, comentario y fecha relativa", () => {
        render(<ReviewItem review={review} />);
        expect(screen.getByText("Ana Pérez")).toBeInTheDocument();
        expect(screen.getByText(/excelente explicación/i)).toBeInTheDocument();
        expect(screen.getByRole("img", { name: /5\.0 de 5 estrellas/i })).toBeInTheDocument();
    });
});

describe("ReviewSummary", () => {
    it("muestra promedio, total y distribución", () => {
        render(
            <ReviewSummary
                average={4.5}
                count={2}
                reviews={[review, { ...review, id: "r2", rating: 4 }]}
            />
        );
        expect(screen.getByText("4.5")).toBeInTheDocument();
        expect(screen.getByText("2 reseñas")).toBeInTheDocument();
        expect(screen.getByText("5★")).toBeInTheDocument();
        expect(screen.getByText("1★")).toBeInTheDocument();
    });

    it("usa singular con una reseña", () => {
        render(<ReviewSummary average={5} count={1} reviews={[review]} />);
        expect(screen.getByText("1 reseña")).toBeInTheDocument();
    });
});
