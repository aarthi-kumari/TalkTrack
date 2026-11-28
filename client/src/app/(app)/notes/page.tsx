"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { toast } from "sonner";

import { QueryError } from "@/components/dashboard/query-error";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiToken } from "@/hooks/use-api-token";
import { useMeetingsQuery, useNotesQuery } from "@/hooks/use-dashboard-queries";
import {
	generateMeetingNotes,
	type Meeting,
	type MeetingNoteListItem,
} from "@/lib/api";
import { formatDate } from "@/lib/meeting-display";

function meetingCountLabel(count: number) {
	return count === 1 ? "1 meeting" : `${count} meetings`;
}

function noteSnippet(note: MeetingNoteListItem | undefined) {
	if (!note) return "";
	const summary = note.content.summary.trim();
	if (summary) return summary;
	const point = note.content.keyPoints.find((item) => item.trim());
	if (point) return point.trim();
	const decision = note.content.decisions.find((item) => item.trim());
	if (decision) return decision.trim();
	const action = note.content.actionItems.find((item) => item.text.trim());
	return action?.text.trim() ?? "";
}

function hasTranscript(meeting: Meeting, note: MeetingNoteListItem | undefined) {
	return (
		(meeting.transcriptCount ?? 0) > 0 ||
		(note?.content.analytics?.transcriptCount ?? 0) > 0
	);
}

type NoteRowState =
	| { kind: "summary"; text: string }
	| { kind: "live" }
	| { kind: "no-speech" }
	| { kind: "generate" };

function noteRowState(
	meeting: Meeting,
	note: MeetingNoteListItem | undefined,
): NoteRowState {
	const snippet = noteSnippet(note);
	if (snippet) return { kind: "summary", text: snippet };
	if (!meeting.endedAt) return { kind: "live" };
	if (!hasTranscript(meeting, note)) return { kind: "no-speech" };
	return { kind: "generate" };
}

function notePlaceholder(state: NoteRowState) {
	switch (state.kind) {
		case "summary":
			return state.text;
		case "live":
			return "Notes will appear as the meeting goes on.";
		case "no-speech":
			return "No speech was captured in this meeting.";
		case "generate":
			return "Notes weren't generated.";
		default: {
			const exhaustive: never = state;
			return exhaustive;
		}
	}
}

function actionCountLabel(note: MeetingNoteListItem | undefined) {
	const count = note?.content.actionItems.length ?? 0;
	return count > 0 ? String(count) : "-";
}

export default function NotesPage() {
	const getToken = useApiToken();
	const queryClient = useQueryClient();
	const meetingsQuery = useMeetingsQuery();
	const notesQuery = useNotesQuery();

	const generate = useMutation({
		mutationFn: async (meetingId: string) => {
			const token = await getToken();
			return generateMeetingNotes(token, meetingId);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ["notes"] });
			void queryClient.invalidateQueries({ queryKey: ["action-items"] });
		},
		onError: () => {
			toast.error("Couldn't generate notes.");
		},
	});

	const notesByMeeting = new Map<string, MeetingNoteListItem>();
	for (const note of notesQuery.data?.notes ?? []) {
		notesByMeeting.set(note.meetingId, note);
	}

	const meetings = meetingsQuery.data ?? [];
	const loading =
		(meetingsQuery.isLoading && !meetingsQuery.data) ||
		(notesQuery.isLoading && !notesQuery.data);
	const failed = Boolean(meetingsQuery.error || notesQuery.error);

	function retry() {
		void meetingsQuery.refetch();
		void notesQuery.refetch();
	}

	return (
		<div className="mx-auto w-full max-w-5xl px-8 py-8">
			<h1 className="text-2xl font-semibold">Notes</h1>
			{meetingsQuery.data ? (
				<p className="mt-1 text-sm text-muted-foreground">
					{meetingCountLabel(meetings.length)}
				</p>
			) : null}

			<div className="mt-6 overflow-hidden rounded-md border">
				{loading ? (
					<div className="flex flex-col gap-2 p-4">
						<Skeleton className="h-16 w-full" />
						<Skeleton className="h-16 w-full" />
						<Skeleton className="h-16 w-full" />
					</div>
				) : failed ? (
					<div className="p-4">
						<QueryError message="Couldn't load notes." onRetry={retry} />
					</div>
				) : meetings.length === 0 ? (
					<p className="px-4 py-8 text-center text-sm text-muted-foreground">
						Notes appear after your first meeting.
					</p>
				) : (
					<ul>
						{meetings.map((meeting) => {
							const note = notesByMeeting.get(meeting.id);
							const state = noteRowState(meeting, note);
							const generating =
								generate.isPending && generate.variables === meeting.id;
							return (
								<li
									key={meeting.id}
									className="relative border-b last:border-0 hover:bg-muted/50"
								>
									<Link
										href={`/notes/${meeting.id}`}
										className="absolute inset-0"
										aria-label={meeting.title}
									/>
									<div className="pointer-events-none relative flex items-start justify-between gap-4 px-4 py-3">
										<div className="min-w-0">
											<p className="font-medium">{meeting.title}</p>
											<p className="mt-0.5 text-sm text-muted-foreground">
												{formatDate(meeting.startedAt)}
											</p>
											<p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
												{notePlaceholder(state)}
											</p>
											{state.kind === "generate" ? (
												<Button
													type="button"
													variant="outline"
													className="pointer-events-auto relative z-10 mt-3 h-9 text-sm font-medium"
													disabled={generating}
													onClick={() => generate.mutate(meeting.id)}
												>
													{generating ? "Generating…" : "Generate notes"}
												</Button>
											) : null}
										</div>
										<p className="shrink-0 text-sm text-muted-foreground">
											{actionCountLabel(note)}
										</p>
									</div>
								</li>
							);
						})}
					</ul>
				)}
			</div>
		</div>
	);
}
