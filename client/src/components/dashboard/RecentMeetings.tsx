"use client";

import Link from "next/link";

import { QueryError } from "@/components/dashboard/query-error";
import { MeetingsTable } from "@/components/meetings/meetings-table";
import { Skeleton } from "@/components/ui/skeleton";
import { useMeetingsQuery, useNotesQuery } from "@/hooks/use-dashboard-queries";

export function RecentMeetings() {
	const meetingsQuery = useMeetingsQuery();
	const notesQuery = useNotesQuery();

	const actionCount = new Map<string, number>();
	if (notesQuery.data) {
		for (const note of notesQuery.data.notes) {
			actionCount.set(note.meetingId, note.content.actionItems.length);
		}
	}

	return (
		<section className="rounded-md border">
			<div className="flex items-center justify-between gap-3 border-b px-4 py-3">
				<h2 className="text-sm font-medium">Recent meetings</h2>
				<Link href="/meetings" className="text-sm font-medium text-primary">
					View all
				</Link>
			</div>
			{meetingsQuery.isLoading && !meetingsQuery.data ? (
				<div className="flex flex-col gap-2 p-4">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
				</div>
			) : meetingsQuery.error ? (
				<div className="p-4">
					<QueryError
						message="Couldn't load meetings."
						onRetry={() => void meetingsQuery.refetch()}
					/>
				</div>
			) : (meetingsQuery.data ?? []).length === 0 ? (
				<p className="px-4 py-8 text-center text-sm text-muted-foreground">
					No meetings yet
				</p>
			) : (
				<MeetingsTable
					meetings={(meetingsQuery.data ?? []).slice(0, 5)}
					actionCount={notesQuery.data ? actionCount : null}
				/>
			)}
		</section>
	);
}
