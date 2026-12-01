import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type DashboardCardProps = {
	title: string;
	action?: ReactNode;
	children: ReactNode;
	className?: string;
};

export function DashboardCard({
	title,
	action,
	children,
	className,
}: DashboardCardProps) {
	return (
		<section className={cn("rounded-xl border bg-card shadow-sm", className)}>
			<div className="flex items-center justify-between gap-3 border-b px-4 py-3">
				<h2 className="text-sm font-medium">{title}</h2>
				{action}
			</div>
			{children}
		</section>
	);
}
