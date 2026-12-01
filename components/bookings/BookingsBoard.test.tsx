import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { transitionBookingAction } from "@/app/(app)/mis-tutorias/actions";
import { AppStoreProvider } from "@/components/providers/AppStoreProvider";
import { BookingStatus, type Booking } from "@/interfaces/booking.interface";
import { UserRole } from "@/interfaces/user.interface";
import { makeBooking, STUDENT_ID, TUTOR_USER_ID } from "@/test/fixtures";
import { BookingsBoard } from "./BookingsBoard";

vi.mock("@/app/(app)/mis-tutorias/actions", () => ({ transitionBookingAction: vi.fn() }));

const student = { id: STUDENT_ID, fullName: "Ana", email: "ana@example.com", roles: [UserRole.STUDENT] };
const tutor = { id: TUTOR_USER_ID, fullName: "Carlos", email: "tutor1@example.com", roles: [UserRole.TUTOR] };

async function renderBoard(bookings: Booking[], user = student, status?: BookingStatus) {
    const userPromise = Promise.resolve(user);
    return act(async () =>
        render(
            <AppStoreProvider userPromise={userPromise}>
                <BookingsBoard bookings={bookings} viewerId={user.id} status={status} page={1} />
            </AppStoreProvider>
        )
    );
}

describe("BookingsBoard", () => {
    it("lista, cuenta por estado y filtra", async () => {
        await renderBoard(
            [makeBooking({ id: "a" }), makeBooking({ id: "b", status: BookingStatus.CANCELLED })],
            student,
            BookingStatus.CANCELLED
        );

        expect(screen.getByRole("link", { name: /Todas.*2/ })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Canceladas.*1/ })).toHaveAttribute("aria-current", "page");
        expect(screen.getAllByRole("article")).toHaveLength(1);
    });

    it("ofrece buscar tutores al estudiante sin reservas", async () => {
        await renderBoard([]);
        expect(await screen.findByRole("link", { name: "Buscar tutores" })).toBeInTheDocument();
    });

    it("al confirmar, el store actualiza el estado de la reserva", async () => {
        vi.mocked(transitionBookingAction).mockResolvedValue({
            done: true,
            transition: { bookingId: "a", status: BookingStatus.CONFIRMED }
        });
        await renderBoard([makeBooking({ id: "a" })], tutor);

        await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));

        expect(await screen.findByText("Confirmada")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Confirmadas.*1/ })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Marcar completada" })).toBeInTheDocument();
    });
});
