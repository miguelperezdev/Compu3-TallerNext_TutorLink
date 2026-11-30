import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Brand } from "@/components/Brand";
import { Alert } from "./Alert";
import { Avatar } from "./Avatar";
import { Badge } from "./Badge";
import { Button, LinkButton } from "./Button";
import { Card } from "./Card";
import { EmptyState } from "./EmptyState";
import { PageHeader } from "./PageHeader";
import { Paginator } from "./Paginator";
import { RatingSummary, Stars } from "./Rating";
import { Section } from "./Section";
import { Skeleton } from "./Skeleton";
import { SubmitButton } from "./SubmitButton";

describe("UI básica", () => {
    it("renderiza Brand en ambos tonos", () => {
        const { rerender } = render(<Brand />);
        expect(screen.getByText("Tutor")).toBeInTheDocument();
        rerender(<Brand tone="light" className="x" />);
        expect(screen.getByText("Link")).toBeInTheDocument();
    });

    it("renderiza Avatar con iniciales y tamaños", () => {
        render(<Avatar name="Ana Pérez" size="lg" className="x" />);
        expect(screen.getByText("AP")).toBeInTheDocument();
    });

    it("renderiza Badge con tono y props", () => {
        render(<Badge tone="success" title="ok">Verificado</Badge>);
        expect(screen.getByTitle("ok")).toHaveTextContent("Verificado");
    });

    it("renderiza Alert con rol según el tono", () => {
        const { rerender } = render(<Alert tone="danger">Error</Alert>);
        expect(screen.getByRole("alert")).toHaveTextContent("Error");
        rerender(<Alert tone="success">Bien</Alert>);
        expect(screen.getByRole("status")).toHaveTextContent("Bien");
    });

    it("renderiza Card, Section, EmptyState y Skeleton", () => {
        render(
            <Card className="x">
                <Section title="Título" action={<span>Acción</span>} id="s1">
                    <EmptyState icon={<span>Icono</span>} title="Vacío" description="Sin datos" action={<span>Crear</span>} />
                </Section>
                <Skeleton className="h-4" />
            </Card>
        );
        expect(screen.getByText("Título")).toBeInTheDocument();
        expect(screen.getByText("Acción")).toBeInTheDocument();
        expect(screen.getByText("Vacío")).toBeInTheDocument();
        expect(screen.getByText("Sin datos")).toBeInTheDocument();
        expect(screen.getByText("Crear")).toBeInTheDocument();
    });

    it("renderiza PageHeader con eyebrow, descripción y acción", () => {
        render(<PageHeader eyebrow="Paso 1" title="Tutores" description="Descripción" action={<button>Nuevo</button>} />);
        expect(screen.getByRole("heading", { name: "Tutores" })).toBeInTheDocument();
        expect(screen.getByText("Paso 1")).toBeInTheDocument();
        expect(screen.getByText("Descripción")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Nuevo" })).toBeInTheDocument();
    });

    it("renderiza botones y links con variantes", () => {
        render(
            <>
                <Button variant="danger" size="sm" fullWidth>Eliminar</Button>
                <LinkButton href="/tutores" variant="secondary" size="lg">Volver</LinkButton>
                <SubmitButton pendingText="Enviando...">Enviar</SubmitButton>
            </>
        );
        expect(screen.getByRole("button", { name: "Eliminar" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Volver" })).toHaveAttribute("href", "/tutores");
        expect(screen.getByRole("button", { name: "Enviar" })).toBeInTheDocument();
    });

    it("renderiza estrellas y resumen de rating", () => {
        const { rerender } = render(<Stars value={4.6} />);
        expect(screen.getByRole("img", { name: "4.6 de 5 estrellas" })).toBeInTheDocument();
        rerender(<RatingSummary average={4.8} count={15} />);
        expect(screen.getByText("4.8")).toBeInTheDocument();
        rerender(<RatingSummary average={0} count={0} />);
        expect(screen.getByText("Sin reseñas aún")).toBeInTheDocument();
    });

    it("Paginator no renderiza con una sola página", () => {
        const { container } = render(<Paginator basePath="/tutores" page={1} totalPages={1} />);
        expect(container).toBeEmptyDOMElement();
    });

    it("Paginator conserva filtros y marca la página actual", () => {
        render(<Paginator basePath="/admin/materias" page={5} totalPages={10} params={{ q: "cal" }} />);
        expect(screen.getByRole("link", { name: "Página anterior" })).toHaveAttribute(
            "href",
            "/admin/materias?q=cal&page=4"
        );
        expect(screen.getByRole("link", { name: "Página 5" })).toHaveAttribute("aria-current", "page");
        expect(screen.getByRole("link", { name: "Página siguiente" })).toHaveAttribute(
            "href",
            "/admin/materias?q=cal&page=6"
        );
        expect(screen.getAllByText("…")).toHaveLength(2);
    });

    it("Paginator deshabilita anterior/siguiente en extremos", () => {
        const { rerender } = render(<Paginator basePath="/x" page={1} totalPages={3} />);
        expect(screen.queryByRole("link", { name: "Página anterior" })).not.toBeInTheDocument();
        rerender(<Paginator basePath="/x" page={3} totalPages={3} />);
        expect(screen.queryByRole("link", { name: "Página siguiente" })).not.toBeInTheDocument();
    });
});
