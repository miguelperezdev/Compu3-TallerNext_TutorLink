import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeBooking } from "@/test/fixtures";
import { BookingSuccess } from "./BookingSuccess";

describe("BookingSuccess", () => {
    it("muestra la reserva enviada y los accesos", () => {
        render(<BookingSuccess booking={makeBooking()} />);

        expect(screen.getByRole("heading", { name: "¡Reserva enviada!" })).toBeInTheDocument();
        expect(screen.getByText(/pendiente de confirmación/i)).toBeInTheDocument();
        expect(screen.getByText("Carlos Tutor")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Ver mis tutorías" })).toHaveAttribute("href", "/mis-tutorias");
        expect(screen.getByRole("link", { name: "Ir al inicio" })).toHaveAttribute("href", "/inicio");
    });
});
