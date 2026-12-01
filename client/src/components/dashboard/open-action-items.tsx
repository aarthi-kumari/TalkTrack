import Link from "next/link";

import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { QueryError } from "@/components/dashboard/query-error";
import { Skeleton } from "@/components/ui/skeleton";
import type { ActionItemDto } from "@/lib/api";
import { formatDate } from "@/lib/meeting-display";

type OpenActionItemsProps = {
	items: ActionItemDto[];
	loading: boolean;
	error: boolean;
	onRetry: () => void;
};

function dueLabel(due?: string) {
	if (!due?.trim()) return "No due date";
	const parsed = new Date(due);
	if (!Number.isNaN(parsed.getTime()) && due.includes("-")) {
		return `Due ${formatDate(due).split(",")[0]}`;
	}
	return `Due ${due}`;
}

export function OpenActionItems({
	items,
	loading,
	error,
	onRetry,
}: OpenActionItemsProps) {
	const latest = (items ?? []).slice(0, 5);

	return (
		<DashboardCard
			title="Pending action items"
			action={
				<Link href="/action-items" className="text-sm font-medium text-primary">
					View all
				</Link>
			}
		>
			{loading ? (
				<div className="flex flex-col gap-2 p-4">
					<Skeleton className="h-12 w-full" />
					<Skeleton className="h-12 w-full" />
					<Skeleton className="h-12 w-full" />
				</div>
			) : error ? (
				<div className="p-4">
					<QueryError
						message="Couldn't load action items."
						onRetry={onRetry}
					/>
				</div>
			) : latest.length === 0 ? (
				<p className="px-4 py-10 text-center text-sm text-muted-foreground">
					No open action items.
				</p>
			) : (
				<ul>
					{latest.map((item) => (
						<li key={item.id} className="border-b last:border-0">
							<Link
								href={`/notes/${item.meetingId}`}
								className="block px-4 py-3 hover:bg-muted/50"
							>
								<p className="text-sm">{item.text}</p>
								<p className="mt-1 text-sm text-muted-foreground">
									{item.meetingTitle} · {dueLabel(item.due)}
								</p>
							</Link>
						</li>
					))}
				</ul>
			)}
		</DashboardCard>
	);
}
