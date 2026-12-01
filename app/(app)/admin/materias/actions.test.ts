import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath, updateTag } from "next/cache";
import { ApiError } from "@/lib/api";
import { requireRole } from "@/lib/session";
import { createSubject, deleteSubject, updateSubject } from "@/lib/subject-api";
import { UserRole } from "@/interfaces/user.interface";
import { makeSubject, makeUser } from "@/test/fixtures";
import { deleteSubjectAction, saveSubjectAction } from "./actions";

vi.mock("next/navigation", () => ({
    redirect: vi.fn((url: string) => {
        throw new Error(`REDIRECT:${url}`);
    })
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), updateTag: vi.fn() }));
vi.mock("@/lib/session", () => ({ requireRole: vi.fn() }));
vi.mock("@/lib/subject-api", () => ({
    createSubject: vi.fn(),
    updateSubject: vi.fn(),
    deleteSubject: vi.fn()
}));

function formData(values: Record<string, string>) {
    const data = new FormData();
    for (const [key, value] of Object.entries(values)) data.set(key, value);
    return data;
}

const valid = { name: "Cálculo I", university: "Icesi", semester: "1" };

beforeEach(() => {
    vi.mocked(requireRole).mockResolvedValue({ token: "jwt", user: makeUser({ roles: [UserRole.ADMIN] }) });
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("saveSubjectAction", () => {
    it("crea una materia, invalida el catálogo y vuelve a la lista", async () => {
        vi.mocked(createSubject).mockResolvedValue(makeSubject());

        await expect(saveSubjectAction({}, formData({ ...valid, id: "" }))).rejects.toThrow(
            "REDIRECT:/admin/materias"
        );

        expect(createSubject).toHaveBeenCalledWith("jwt", valid);
        expect(updateTag).toHaveBeenCalledWith("subjects");
        expect(revalidatePath).toHaveBeenCalledWith("/admin/materias");
    });

    it("actualiza una materia, invalida su tag y vuelve a la lista", async () => {
        vi.mocked(updateSubject).mockResolvedValue(makeSubject());

        await expect(saveSubjectAction({}, formData({ ...valid, id: "s1" }))).rejects.toThrow(
            "REDIRECT:/admin/materias"
        );

        expect(updateSubject).toHaveBeenCalledWith("jwt", "s1", valid);
        expect(updateTag).toHaveBeenCalledWith("subject-s1");
        expect(updateTag).toHaveBeenCalledWith("subjects");
    });

    it("valida los campos antes de llamar a la API", async () => {
        const state = await saveSubjectAction({}, formData({ name: "", university: "x", semester: "" }));

        expect(state.errors).toMatchObject({
            name: expect.any(String),
            university: expect.any(String),
            semester: expect.any(String)
        });
        expect(createSubject).not.toHaveBeenCalled();
        expect(updateSubject).not.toHaveBeenCalled();
    });

    it("maneja errores de API", async () => {
        vi.mocked(createSubject).mockRejectedValueOnce(new ApiError(409, "duplicada"));
        await expect(saveSubjectAction({}, formData(valid))).resolves.toMatchObject({
            error: expect.stringMatching(/ya existe/i)
        });

        vi.mocked(createSubject).mockRejectedValueOnce(new ApiError(403, "forbidden"));
        await expect(saveSubjectAction({}, formData(valid))).resolves.toMatchObject({
            error: expect.stringMatching(/permiso/i)
        });

        vi.mocked(createSubject).mockRejectedValueOnce(new ApiError(400, "bad"));
        await expect(saveSubjectAction({}, formData(valid))).resolves.toMatchObject({ error: "bad" });

        vi.mocked(createSubject).mockRejectedValueOnce(new Error("network"));
        await expect(saveSubjectAction({}, formData(valid))).resolves.toMatchObject({
            error: expect.stringMatching(/no pudimos conectar/i)
        });
    });

    it("401 redirige a sesión vencida", async () => {
        vi.mocked(createSubject).mockRejectedValue(new ApiError(401, "expired"));
        await expect(saveSubjectAction({}, formData(valid))).rejects.toThrow(
            "REDIRECT:/session-expired?from=%2Fadmin%2Fmaterias"
        );
    });
});

describe("deleteSubjectAction", () => {
    it("elimina e invalida etiquetas", async () => {
        vi.mocked(deleteSubject).mockResolvedValue(makeSubject());

        const state = await deleteSubjectAction({}, formData({ id: "s1" }));

        expect(deleteSubject).toHaveBeenCalledWith("jwt", "s1");
        expect(updateTag).toHaveBeenCalledWith("subjects");
        expect(updateTag).toHaveBeenCalledWith("subject-s1");
        expect(state).toEqual({ done: true });
    });

    it("rechaza id vacío y maneja 404/403/red", async () => {
        await expect(deleteSubjectAction({}, formData({ id: "" }))).resolves.toEqual({
            error: "Materia inválida."
        });

        vi.mocked(deleteSubject).mockRejectedValueOnce(new ApiError(404, "missing"));
        await expect(deleteSubjectAction({}, formData({ id: "s1" }))).resolves.toMatchObject({
            error: expect.stringMatching(/ya no existe/i)
        });

        vi.mocked(deleteSubject).mockRejectedValueOnce(new ApiError(403, "forbidden"));
        await expect(deleteSubjectAction({}, formData({ id: "s1" }))).resolves.toMatchObject({
            error: expect.stringMatching(/permiso/i)
        });

        vi.mocked(deleteSubject).mockRejectedValueOnce(new Error("network"));
        await expect(deleteSubjectAction({}, formData({ id: "s1" }))).resolves.toMatchObject({
            error: expect.stringMatching(/reservas asociadas/i)
        });
    });

    it("401 redirige a sesión vencida", async () => {
        vi.mocked(deleteSubject).mockRejectedValue(new ApiError(401, "expired"));
        await expect(deleteSubjectAction({}, formData({ id: "s1" }))).rejects.toThrow(
            "REDIRECT:/session-expired?from=%2Fadmin%2Fmaterias"
        );
    });
});
