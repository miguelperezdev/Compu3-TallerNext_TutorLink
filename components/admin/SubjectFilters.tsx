import { Input } from "@/components/form-ui/Input";
import { Button } from "@/components/ui/Button";
import type { SubjectSearchParams } from "@/lib/admin-subjects";

export function SubjectFilters({ values }: { values: SubjectSearchParams }) {
    return (
        <form method="get" className="mb-6 grid gap-3 rounded-card border border-line bg-surface p-4 md:grid-cols-4">
            <Input label="Buscar" name="q" id="filter-q" defaultValue={values.q} placeholder="Nombre de la materia" />
            <Input label="Universidad" name="university" id="filter-university" defaultValue={values.university} />
            <Input label="Semestre" name="semester" id="filter-semester" defaultValue={values.semester} />
            <div className="flex items-end gap-2">
                <Button type="submit">Filtrar</Button>
                <a href="?" className="text-sm font-semibold text-brand-700 hover:underline">
                    Limpiar
                </a>
            </div>
        </form>
    );
}
