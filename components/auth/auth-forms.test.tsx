import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loginAction, registerAction } from "@/app/(auth)/actions";
import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";

vi.mock("@/app/(auth)/actions", () => ({
    loginAction: vi.fn(),
    registerAction: vi.fn()
}));

beforeEach(() => {
    vi.clearAllMocks();
});

describe("LoginForm", () => {
    it("muestra aviso de sesión expirada y conserva el from", () => {
        render(<LoginForm from="/panel" expired />);
        expect(screen.getByText(/sesión expiró/i)).toBeInTheDocument();
        expect(screen.getByDisplayValue("/panel")).toHaveAttribute("type", "hidden");
        expect(screen.getByRole("button", { name: "Ingresar" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Regístrate" })).toHaveAttribute("href", "/register");
    });

    it("muestra el error que devuelve la acción", async () => {
        vi.mocked(loginAction).mockResolvedValue({ error: "Correo o contraseña incorrectos.", email: "ana@example.com" });
        render(<LoginForm />);

        await userEvent.type(screen.getByLabelText("Correo electrónico"), "ana@example.com");
        await userEvent.type(screen.getByLabelText("Contraseña"), "Secreta123");
        await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("incorrectos");
        expect(screen.getByLabelText("Correo electrónico")).toHaveValue("ana@example.com");
    });
});

describe("LoginForm con 2FA", () => {
    it("pide el código sin borrar la contraseña", async () => {
        vi.mocked(loginAction).mockResolvedValue({ requiresCode: true, email: "ana@example.com" });
        render(<LoginForm />);

        await userEvent.type(screen.getByLabelText("Correo electrónico"), "ana@example.com");
        await userEvent.type(screen.getByLabelText("Contraseña"), "Secreta123");
        expect(screen.queryByLabelText("Código de verificación")).not.toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));

        expect(await screen.findByLabelText("Código de verificación")).toBeInTheDocument();
        expect(screen.getByLabelText("Contraseña")).toHaveValue("Secreta123");
    });
});

describe("RegisterForm", () => {
    it("muestra errores por campo", async () => {
        vi.mocked(registerAction).mockResolvedValue({
            errors: { email: "Correo inválido", password: "Muy corta" },
            fullName: "Ana"
        });
        render(<RegisterForm />);

        await userEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));

        expect(await screen.findByText("Correo inválido")).toBeInTheDocument();
        expect(screen.getByText("Muy corta")).toBeInTheDocument();
        expect(screen.getByLabelText("Nombre completo")).toHaveValue("Ana");
        expect(screen.getByRole("link", { name: "Inicia sesión" })).toHaveAttribute("href", "/login");
    });
});
