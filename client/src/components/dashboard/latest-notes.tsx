"use client";

import Link from "next/link";

import { QueryError } from "@/components/dashboard/query-error";
import { Skeleton } from "@/components/ui/skeleton";
import { useNotesQuery } from "@/hooks/use-dashboard-queries";
import type { MeetingNoteListItem } from "@/lib/api";

function latestNote(notes: MeetingNoteListItem[]) {
	return [...notes].sort(
		(a, b) =>
			new Date(b.meeting.startedAt).getTime() -
			new Date(a.meeting.startedAt).getTime(),
	)[0];
}

function summaryText(note: MeetingNoteListItem) {
	const summary = note.content.summary.trim();
	if (summary) return summary;
	const point = note.content.keyPoints.find((item) => item.trim());
	if (point) return point;
	const manual = note.content.manualNotes.find((item) => item.trim());
	return manual ?? "No summary yet.";
}

export function LatestNotes() {
	const query = useNotesQuery();
	const note = query.data ? latestNote(query.data.notes) : undefined;

	return (
		<section className="rounded-md border">
			<div className="border-b px-4 py-3">
				<h2 className="text-sm font-medium">Latest notes</h2>
			</div>
			{query.isLoading && !query.data ? (
				<div className="flex flex-col gap-2 p-4">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-2/3" />
				</div>
			) : query.error ? (
				<div className="p-4">
					<QueryError
						message="Couldn't load notes."
						onRetry={() => void query.refetch()}
					/>
				</div>
			) : !note ? (
				<p className="px-4 py-8 text-center text-sm text-muted-foreground">
					Notes appear after your first meeting.
				</p>
			) : (
				<div className="flex flex-col gap-3 px-4 py-4">
					<p className="text-sm font-medium">{note.meeting.title}</p>
					<p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
						{summaryText(note)}
					</p>
					<Link
						href={`/notes/${note.meetingId}`}
						className="text-sm font-medium text-primary"
					>
						Read notes
					</Link>
				</div>
			)}
		</section>
	);
}
