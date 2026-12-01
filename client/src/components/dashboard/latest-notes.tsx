import Link from "next/link";

import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { QueryError } from "@/components/dashboard/query-error";
import { Skeleton } from "@/components/ui/skeleton";
import type { MeetingNoteListItem } from "@/lib/api";
import { formatDate } from "@/lib/meeting-display";

type LatestNotesProps = {
	notes: MeetingNoteListItem[];
	loading: boolean;
	error: boolean;
	onRetry: () => void;
};

function preview(note: MeetingNoteListItem) {
	const summary = note.content.summary.trim();
	if (summary) return summary;
	const point = note.content.keyPoints.find((item) => item.trim());
	return point?.trim() || "No summary yet.";
}

export function LatestNotes({
	notes,
	loading,
	error,
	onRetry,
}: LatestNotesProps) {
	const latest = [...(notes ?? [])]
		.sort(
			(a, b) =>
				new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
		)
		.slice(0, 4);

	return (
		<DashboardCard
			title="Latest AI notes"
			action={
				<Link href="/notes" className="text-sm font-medium text-primary">
					View all
				</Link>
			}
		>
			{loading ? (
				<div className="flex flex-col gap-2 p-4">
					<Skeleton className="h-16 w-full" />
					<Skeleton className="h-16 w-full" />
				</div>
			) : error ? (
				<div className="p-4">
					<QueryError message="Couldn't load notes." onRetry={onRetry} />
				</div>
			) : latest.length === 0 ? (
				<p className="px-4 py-10 text-center text-sm text-muted-foreground">
					Notes appear after your first meeting.
				</p>
			) : (
				<ul>
					{latest.map((note) => (
						<li key={note.id} className="border-b px-4 py-3 last:border-0">
							<p className="text-sm font-medium">{note.meeting.title}</p>
							<p className="mt-0.5 text-sm text-muted-foreground">
								{formatDate(note.meeting.startedAt)}
							</p>
							<p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
								{preview(note)}
							</p>
							<Link
								href={`/notes/${note.meetingId}`}
								className="mt-2 inline-block text-sm font-medium text-primary"
							>
								Read notes
							</Link>
						</li>
					))}
				</ul>
			)}
		</DashboardCard>
	);
}
