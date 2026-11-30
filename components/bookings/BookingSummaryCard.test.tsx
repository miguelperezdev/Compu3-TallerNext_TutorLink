import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BookingStatus } from "@/interfaces/booking.interface";
import { makeBooking } from "@/test/fixtures";
import { BookingStatusBadge } from "./BookingStatusBadge";
import { BookingSummaryCard } from "./BookingSummaryCard";

describe("BookingSummaryCard", () => {
    it("muestra al tutor cuando la ve el estudiante", () => {
        const booking = makeBooking();
        render(<BookingSummaryCard booking={booking} viewerId={booking.student.id} actions={<button>Acción</button>} />);

        expect(screen.getByText("Carlos Tutor")).toBeInTheDocument();
        expect(screen.getByText("Cálculo I")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Acción" })).toBeInTheDocument();
        expect(screen.getByText("Pendiente")).toBeInTheDocument();
    });

    it("muestra al estudiante cuando la ve el tutor", () => {
        const booking = makeBooking();
        render(<BookingSummaryCard booking={booking} viewerId={booking.tutorProfile.user.id} />);

        expect(screen.getByText("Ana Estudiante")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Acción" })).not.toBeInTheDocument();
    });
});

describe("BookingStatusBadge", () => {
    it.each([
        [BookingStatus.PENDING, "Pendiente"],
        [BookingStatus.CONFIRMED, "Confirmada"],
        [BookingStatus.COMPLETED, "Completada"],
        [BookingStatus.CANCELLED, "Cancelada"]
    ])("muestra %s como %s", (status, label) => {
        render(<BookingStatusBadge status={status} />);
        expect(screen.getByText(label)).toBeInTheDocument();
    });
});
