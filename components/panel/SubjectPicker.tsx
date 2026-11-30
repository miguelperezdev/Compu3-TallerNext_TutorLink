import type { Subject } from "@/interfaces/subject.interface";

export function SubjectPicker({subjects, selected, error}: {
    subjects: Subject[];
    selected: string[];
    error?: string;
}) {
    const grouped = subjects.reduce<Record<string, Subject[]>>((acc, subject) => {
        const key = `${subject.university} · Semestre ${subject.semester}`;
        acc[key] = [...(acc[key] ?? []), subject];
        return acc;
    }, {});

    return (
        <fieldset className="flex flex-col gap-3">
            <legend className="text-sm font-semibold">Materias que dictas</legend>
            {Object.entries(grouped).map(([group, items]) => (
                <div key={group} className="rounded-xl border border-line p-3">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">
                        {group}
                    </p>
                    <ul className="grid gap-2 sm:grid-cols-2">
                        {items.map((subject) => (
                            <li key={subject.id}>
                                <label className="flex items-center gap-2 text-sm">
                                    <input
                                        type="checkbox"
                                        name="subjectIds"
                                        value={subject.id}
                                        defaultChecked={selected.includes(subject.id)}
                                    />
                                    {subject.name}
                                </label>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
            {subjects.length === 0 && (
                <p className="text-sm text-ink-soft">No hay materias disponibles.</p>
            )}
            {error && (
                <p role="alert" className="text-xs font-medium text-danger-600">
                    {error}
                </p>
            )}
        </fieldset>
    );
}
