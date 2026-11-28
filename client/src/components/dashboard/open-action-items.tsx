"use client";

import Link from "next/link";

import { QueryError } from "@/components/dashboard/query-error";
import { Skeleton } from "@/components/ui/skeleton";
import { useActionItemsQuery } from "@/hooks/use-dashboard-queries";

export function OpenActionItems() {
	const query = useActionItemsQuery();
	const items = (query.data?.items ?? []).slice(0, 5);

	return (
		<section className="rounded-md border">
			<div className="flex items-center justify-between gap-3 border-b px-4 py-3">
				<h2 className="text-sm font-medium">Open action items</h2>
				<Link href="/action-items" className="text-sm font-medium text-primary">
					View all
				</Link>
			</div>
			{query.isLoading && !query.data ? (
				<div className="flex flex-col gap-2 p-4">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
				</div>
			) : query.error ? (
				<div className="p-4">
					<QueryError
						message="Couldn't load action items."
						onRetry={() => void query.refetch()}
					/>
				</div>
			) : items.length === 0 ? (
				<p className="px-4 py-8 text-center text-sm text-muted-foreground">
					No open action items.
				</p>
			) : (
				<ul>
					{items.map((item) => (
						<li key={item.id} className="border-b last:border-0">
							<Link
								href={`/notes/${item.meetingId}`}
								className="block px-4 py-3 hover:bg-muted/60"
							>
								<p className="text-sm">{item.text}</p>
								<p className="text-sm text-muted-foreground">
									{item.meetingTitle}
								</p>
							</Link>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}
