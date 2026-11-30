import Link from "next/link";
import type { Subject } from "@/interfaces/subject.interface";
import { ROUTES } from "@/lib/routes";
import { DeleteSubjectButton } from "./DeleteSubjectButton";

export function SubjectsTable({ subjects }: { subjects: Subject[] }) {
    return (
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
            <table className="w-full min-w-[48rem] text-left text-sm">
                <thead className="bg-canvas text-xs font-bold uppercase tracking-wider text-ink-muted">
                    <tr>
                        <th className="p-3">Materia</th>
                        <th className="p-3">Universidad</th>
                        <th className="p-3">Semestre</th>
                        <th className="p-3">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {subjects.map((subject) => (
                        <tr key={subject.id} className="border-t border-line">
                            <td className="p-3 font-semibold">{subject.name}</td>
                            <td className="p-3">{subject.university}</td>
                            <td className="p-3">{subject.semester}</td>
                            <td className="p-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Link
                                        href={`${ROUTES.adminSubjects}?edit=${subject.id}`}
                                        className="text-sm font-semibold text-brand-700 hover:underline"
                                    >
                                        Editar
                                    </Link>
                                    <DeleteSubjectButton subjectId={subject.id} />
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
