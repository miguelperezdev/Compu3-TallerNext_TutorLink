import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { UserRole, type SessionUser } from "@/interfaces/user.interface";
import { AppStoreProvider, useCurrentUser } from "./AppStoreProvider";
import { RoleGate } from "./RoleGate";

const tutor: SessionUser = { id: "t1", fullName: "Carlos Tutor", email: "tutor1@example.com", roles: [UserRole.TUTOR] };

function Name() {
    return <p>{useCurrentUser()?.fullName ?? "Sin sesión"}</p>;
}

async function renderWith(user: SessionUser | null) {
    const userPromise = Promise.resolve(user);
    return act(async () =>
        render(
            <AppStoreProvider userPromise={userPromise}>
                <Name />
                <RoleGate roles={[UserRole.TUTOR]} fallback={<p>No eres tutor</p>}>
                    <p>Zona de tutor</p>
                </RoleGate>
                <RoleGate roles={[UserRole.ADMIN]}>
                    <p>Zona de admin</p>
                </RoleGate>
            </AppStoreProvider>
        )
    );
}

describe("AppStoreProvider + RoleGate", () => {
    it("comparte el usuario y muestra solo lo que su rol permite", async () => {
        await renderWith(tutor);

        expect(await screen.findByText("Carlos Tutor")).toBeInTheDocument();
        expect(screen.getByText("Zona de tutor")).toBeInTheDocument();
        expect(screen.queryByText("Zona de admin")).not.toBeInTheDocument();
    });

    it("sin sesión no muestra zonas protegidas", async () => {
        await renderWith(null);

        expect(await screen.findByText("Sin sesión")).toBeInTheDocument();
        expect(screen.getByText("No eres tutor")).toBeInTheDocument();
        expect(screen.queryByText("Zona de tutor")).not.toBeInTheDocument();
    });

    it("falla con un mensaje claro fuera del provider", () => {
        expect(() => render(<Name />)).toThrow(/AppStoreProvider/);
    });
});
