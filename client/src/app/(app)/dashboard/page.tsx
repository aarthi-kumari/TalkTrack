"use client";

import { useMemo, useState } from "react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import {
	buildMeetingSeries,
	formatTotalMinutes,
	inDateRange,
	matchesText,
	meetingMinutes,
	noteWasGenerated,
	percentChange,
	previousRange,
	rangeForPreset,
	type ChartMode,
	type DateRangePreset,
} from "@/components/dashboard/dashboard-model";
import { LatestNotes } from "@/components/dashboard/latest-notes";
import { LiveMeetingBanner } from "@/components/dashboard/live-meeting-banner";
import { MeetingActivityChart } from "@/components/dashboard/meeting-activity-chart";
import { OpenActionItems } from "@/components/dashboard/open-action-items";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { RecentMeetings } from "@/components/dashboard/RecentMeetings";
import { StatCards } from "@/components/dashboard/stat-cards";
import {
	useActionItemsQuery,
	useMeetingsQuery,
	useNotesQuery,
} from "@/hooks/use-dashboard-queries";
import type { ActionItemDto, Meeting, MeetingNoteListItem } from "@/lib/api";
import { useUserStore } from "@/stores/user-store";

export default function DashboardPage() {
	const { isSyncing, syncError } = useUserStore();
	const [query, setQuery] = useState("");
	const [preset, setPreset] = useState<DateRangePreset>("30d");
	const [chartMode, setChartMode] = useState<ChartMode>("weekly");
	const meetingsQuery = useMeetingsQuery();
	const notesQuery = useNotesQuery();
	const actionItemsQuery = useActionItemsQuery();

	const range = useMemo(() => rangeForPreset(preset), [preset]);
	const prior = previousRange(range);
	const allMeetings: Meeting[] = meetingsQuery.data ?? [];
	const allNotes: MeetingNoteListItem[] = notesQuery.data?.notes ?? [];
	const allItems: ActionItemDto[] = actionItemsQuery.data?.items ?? [];

	const meetingsInRange = allMeetings.filter((meeting) =>
		inDateRange(meeting.startedAt, range),
	);
	const priorMeetings = prior
		? allMeetings.filter((meeting) => inDateRange(meeting.startedAt, prior))
		: [];

	const notesInRange = allNotes.filter((note) =>
		inDateRange(note.createdAt, range),
	);
	const generatedNotes = notesInRange.filter(noteWasGenerated);
	const priorGenerated = prior
		? allNotes.filter(
				(note) => inDateRange(note.createdAt, prior) && noteWasGenerated(note),
			)
		: [];

	const itemsInRange = allItems.filter((item) => {
		const meeting = allMeetings.find((entry) => entry.id === item.meetingId);
		if (!meeting) return range.start === null;
		return inDateRange(meeting.startedAt, range);
	});
	const priorItems = prior
		? allItems.filter((item) => {
				const meeting = allMeetings.find((entry) => entry.id === item.meetingId);
				if (!meeting) return false;
				return inDateRange(meeting.startedAt, prior);
			})
		: [];

	const durationMinutes = meetingsInRange.reduce((total, meeting) => {
		return total + (meetingMinutes(meeting) ?? 0);
	}, 0);
	const priorDuration = priorMeetings.reduce((total, meeting) => {
		return total + (meetingMinutes(meeting) ?? 0);
	}, 0);

	const searchedMeetings = meetingsInRange
		.filter((meeting) => matchesText(query, meeting.title, meeting.host?.name))
		.sort(
			(a, b) =>
				new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
		);
	const searchedNotes = notesInRange.filter((note) =>
		matchesText(query, note.meeting.title, note.content.summary),
	);
	const searchedItems = itemsInRange.filter((item: ActionItemDto) =>
		matchesText(query, item.text, item.meetingTitle),
	);

	const series = buildMeetingSeries(allMeetings, range, chartMode);

	return (
		<div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
			<DashboardHeader
				query={query}
				onQueryChange={setQuery}
				preset={preset}
				onPresetChange={setPreset}
			/>

			{isSyncing ? (
				<p className="mt-4 text-sm text-muted-foreground">Syncing account…</p>
			) : null}
			{syncError ? (
				<div className="mt-4 rounded-xl border bg-muted px-4 py-3 text-sm text-muted-foreground shadow-sm">
					Couldn&apos;t sync your account.
				</div>
			) : null}

			<div className="mt-6 flex flex-col gap-4">
				<LiveMeetingBanner />
				<StatCards
					meetings={String(meetingsInRange.length)}
					duration={formatTotalMinutes(durationMinutes)}
					actionItems={String(itemsInRange.length)}
					notes={String(generatedNotes.length)}
					trends={{
						meetings: percentChange(meetingsInRange.length, priorMeetings.length),
						duration: percentChange(durationMinutes, priorDuration),
						actionItems: percentChange(itemsInRange.length, priorItems.length),
						notes: percentChange(generatedNotes.length, priorGenerated.length),
					}}
					loadingMeetings={meetingsQuery.isLoading && !meetingsQuery.data}
					loadingActions={actionItemsQuery.isLoading && !actionItemsQuery.data}
					loadingNotes={notesQuery.isLoading && !notesQuery.data}
					meetingsError={Boolean(meetingsQuery.error)}
					actionsError={Boolean(actionItemsQuery.error)}
					notesError={Boolean(notesQuery.error)}
					onRetryMeetings={() => void meetingsQuery.refetch()}
					onRetryActions={() => void actionItemsQuery.refetch()}
					onRetryNotes={() => void notesQuery.refetch()}
				/>

				<div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
					<div className="lg:col-span-2">
						<MeetingActivityChart
							points={series.points}
							caption={series.caption}
							mode={chartMode}
							onModeChange={setChartMode}
							loading={meetingsQuery.isLoading && !meetingsQuery.data}
							error={Boolean(meetingsQuery.error)}
							onRetry={() => void meetingsQuery.refetch()}
						/>
					</div>
					<div className="flex flex-col gap-4">
						<OpenActionItems
							items={searchedItems}
							loading={actionItemsQuery.isLoading && !actionItemsQuery.data}
							error={Boolean(actionItemsQuery.error)}
							onRetry={() => void actionItemsQuery.refetch()}
						/>
						<QuickActions />
					</div>
				</div>

				<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
					<RecentMeetings
						meetings={searchedMeetings}
						loading={meetingsQuery.isLoading && !meetingsQuery.data}
						error={Boolean(meetingsQuery.error)}
						onRetry={() => void meetingsQuery.refetch()}
					/>
					<LatestNotes
						notes={searchedNotes}
						loading={notesQuery.isLoading && !notesQuery.data}
						error={Boolean(notesQuery.error)}
						onRetry={() => void notesQuery.refetch()}
					/>
				</div>
			</div>
		</div>
	);
}
