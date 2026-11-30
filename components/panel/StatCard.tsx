import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";

export function StatCard({label, value, icon}: {
    label: string;
    value: ReactNode;
    icon?: ReactNode;
}) {
    return (
        <Card className="flex items-center gap-3">
            {icon && <span className="text-2xl text-brand-600">{icon}</span>}
            <div>
                <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">{label}</p>
                <p className="text-2xl font-extrabold">{value}</p>
            </div>
        </Card>
    );
}
