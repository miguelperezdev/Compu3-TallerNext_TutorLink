import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { twoFactorAction } from "@/app/(app)/perfil/actions";
import { TwoFactorSettings } from "./TwoFactorSettings";

vi.mock("@/app/(app)/perfil/actions", () => ({ twoFactorAction: vi.fn() }));

describe("TwoFactorSettings", () => {
    it("recorre la configuración: Configurar -> QR y código", async () => {
        vi.mocked(twoFactorAction).mockResolvedValue({
            enabled: false,
            setup: { secret: "ABC123", qrCode: "data:image/png;base64,x" }
        });
        render(<TwoFactorSettings enabled={false} />);
        expect(screen.getByText("Inactiva")).toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "Configurar" }));

        expect(await screen.findByRole("img", { name: /código qr/i })).toBeInTheDocument();
        expect(screen.getByText("ABC123")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Activar" })).toBeInTheDocument();
    });

    it("con 2FA activa pide código para desactivar", () => {
        render(<TwoFactorSettings enabled />);
        expect(screen.getByText("Activa")).toBeInTheDocument();
        expect(screen.getByLabelText("Código de 6 dígitos")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Desactivar" })).toBeInTheDocument();
    });
});
