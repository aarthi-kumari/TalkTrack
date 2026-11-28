"use client";

import { useState } from "react";

import { QueryError } from "@/components/dashboard/query-error";
import { MeetingsTable } from "@/components/meetings/meetings-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMeetingsQuery, useNotesQuery } from "@/hooks/use-dashboard-queries";
import type { Meeting } from "@/lib/api";
import { formatDate } from "@/lib/meeting-display";
import { cn } from "@/lib/utils";

const statusFilters = ["all", "live", "ended"] as const;
type StatusFilter = (typeof statusFilters)[number];

function filterName(filter: StatusFilter): string {
	switch (filter) {
		case "all":
			return "All";
		case "live":
			return "Live";
		case "ended":
			return "Ended";
		default: {
			const exhaustive: never = filter;
			return exhaustive;
		}
	}
}

function filterLabel(filter: StatusFilter, count: number | null): string {
	const name = filterName(filter);
	return count === null ? name : `${name} (${count})`;
}

function matchesStatus(meeting: Meeting, filter: StatusFilter): boolean {
	switch (filter) {
		case "all":
			return true;
		case "live":
			return !meeting.endedAt;
		case "ended":
			return Boolean(meeting.endedAt);
		default: {
			const exhaustive: never = filter;
			return exhaustive;
		}
	}
}

export default function MeetingsPage() {
	const [search, setSearch] = useState("");
	const [filter, setFilter] = useState<StatusFilter>("all");
	const meetingsQuery = useMeetingsQuery();
	const notesQuery = useNotesQuery();

	const actionCount = new Map<string, number>();
	if (notesQuery.data) {
		for (const note of notesQuery.data.notes) {
			actionCount.set(note.meetingId, note.content.actionItems.length);
		}
	}

	const query = search.trim().toLowerCase();
	const searched = (meetingsQuery.data ?? []).filter((meeting) => {
		if (!query) return true;
		return meeting.title.toLowerCase().includes(query);
	});
	const counts: Record<StatusFilter, number> = {
		all: searched.length,
		live: searched.filter((meeting) => !meeting.endedAt).length,
		ended: searched.filter((meeting) => Boolean(meeting.endedAt)).length,
	};
	const meetings = searched.filter((meeting) => matchesStatus(meeting, filter));

	return (
		<div className="mx-auto w-full max-w-5xl px-8 py-8">
			<h1 className="text-2xl font-semibold">Meetings</h1>

			<div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<Input
					value={search}
					onChange={(event) => setSearch(event.target.value)}
					placeholder="Search meetings"
					aria-label="Search meetings"
					className="h-9 sm:max-w-xs"
				/>
				<div className="flex flex-wrap gap-1" role="group" aria-label="Status">
					{statusFilters.map((value) => {
						const active = filter === value;
						return (
							<Button
								key={value}
								type="button"
								variant="ghost"
								className={cn(
									"h-9 px-3 text-sm",
									active
										? "bg-muted font-medium text-foreground hover:bg-muted"
										: "font-normal text-muted-foreground hover:bg-muted/60",
								)}
								onClick={() => setFilter(value)}
							>
								{filterLabel(
									value,
									meetingsQuery.data ? counts[value] : null,
								)}
							</Button>
						);
					})}
				</div>
			</div>

			<div className="mt-4 overflow-hidden rounded-md border">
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
				) : meetings.length === 0 ? (
					<p className="px-4 py-8 text-center text-sm text-muted-foreground">
						{meetingsQuery.data?.length
							? "No meetings match."
							: "No meetings yet"}
					</p>
				) : (
					<MeetingsTable
						meetings={meetings}
						actionCount={notesQuery.data ? actionCount : null}
						showMenu
						statusBadge
						dashOnZero
						formatWhen={formatDate}
						rowClassName="hover:bg-muted/50 focus-visible:bg-muted/50"
					/>
				)}
			</div>
		</div>
	);
}
