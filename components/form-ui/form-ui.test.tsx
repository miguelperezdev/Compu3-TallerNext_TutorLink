import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Input } from "./Input";
import { Select } from "./Select";
import { Textarea } from "./Textarea";

describe("form-ui", () => {
    it("Input muestra label, hint y error accesible", () => {
        const { rerender } = render(<Input label="Nombre" name="name" hint="Tu nombre" />);
        expect(screen.getByLabelText("Nombre")).toHaveAttribute("aria-describedby", "name-hint");
        expect(screen.getByText("Tu nombre")).toBeInTheDocument();

        rerender(<Input label="Nombre" name="name" hint="Tu nombre" error="Requerido" />);
        expect(screen.getByLabelText("Nombre")).toHaveAttribute("aria-invalid", "true");
        expect(screen.getByLabelText("Nombre")).toHaveAttribute("aria-describedby", "name-error");
        expect(screen.getByRole("alert")).toHaveTextContent("Requerido");
    });

    it("Select muestra placeholder y opciones", () => {
        render(
            <Select
                label="Materia"
                name="subject"
                placeholder="Todas"
                options={[
                    { value: "s1", label: "Cálculo" },
                    { value: "s2", label: "Álgebra" }
                ]}
                error="Elige una"
            />
        );
        expect(screen.getByLabelText("Materia")).toHaveValue("");
        expect(screen.getByRole("option", { name: "Todas" })).toHaveValue("");
        expect(screen.getByRole("option", { name: "Cálculo" })).toHaveValue("s1");
        expect(screen.getByRole("alert")).toHaveTextContent("Elige una");
    });

    it("Select sin placeholder no agrega opción vacía", () => {
        render(<Select label="Orden" name="sort" options={[{ value: "name", label: "Nombre" }]} />);
        expect(screen.getAllByRole("option")).toHaveLength(1);
    });

    it("Textarea permite filas y error", () => {
        render(<Textarea label="Bio" name="bio" rows={6} error="Muy corta" />);
        expect(screen.getByLabelText("Bio")).toHaveAttribute("rows", "6");
        expect(screen.getByLabelText("Bio")).toHaveAttribute("aria-invalid", "true");
        expect(screen.getByRole("alert")).toHaveTextContent("Muy corta");
    });
});
