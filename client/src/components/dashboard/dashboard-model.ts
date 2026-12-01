import type { Meeting, MeetingNoteListItem } from "@/lib/api";

export type DateRangePreset = "7d" | "30d" | "90d" | "all";
export type ChartMode = "weekly" | "monthly";

export type DateRange = {
	start: Date | null;
	end: Date;
};

export type ChartPoint = {
	label: string;
	count: number;
};

const MONTHS = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sept",
	"Oct",
	"Nov",
	"Dec",
] as const;

function startOfDay(date: Date) {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number) {
	const next = new Date(date);
	next.setDate(next.getDate() + days);
	return next;
}

function addMonths(date: Date, months: number) {
	return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

function startOfWeek(date: Date) {
	const day = startOfDay(date);
	const weekday = (day.getDay() + 6) % 7;
	return addDays(day, -weekday);
}

function startOfMonth(date: Date) {
	return new Date(date.getFullYear(), date.getMonth(), 1);
}

function shortDay(date: Date) {
	return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

export function rangeForPreset(preset: DateRangePreset, now = new Date()): DateRange {
	const end = new Date(now);
	end.setHours(23, 59, 59, 999);
	switch (preset) {
		case "all":
			return { start: null, end };
		case "7d":
			return { start: startOfDay(addDays(now, -6)), end };
		case "30d":
			return { start: startOfDay(addDays(now, -29)), end };
		case "90d":
			return { start: startOfDay(addDays(now, -89)), end };
		default: {
			const exhaustive: never = preset;
			return exhaustive;
		}
	}
}

export function previousRange(range: DateRange): DateRange | null {
	if (!range.start) return null;
	const length = range.end.getTime() - range.start.getTime();
	return {
		start: new Date(range.start.getTime() - length),
		end: new Date(range.start.getTime() - 1),
	};
}

export function inDateRange(iso: string, range: DateRange) {
	const time = new Date(iso).getTime();
	if (!Number.isFinite(time)) return false;
	if (time > range.end.getTime()) return false;
	if (range.start && time < range.start.getTime()) return false;
	return true;
}

export function matchesText(query: string, ...fields: Array<string | null | undefined>) {
	const needle = query.trim().toLowerCase();
	if (!needle) return true;
	return fields.some((field) => field?.toLowerCase().includes(needle));
}

export function meetingMinutes(meeting: Pick<Meeting, "startedAt" | "endedAt">) {
	if (!meeting.startedAt || !meeting.endedAt) return null;
	const start = new Date(meeting.startedAt).getTime();
	const end = new Date(meeting.endedAt).getTime();
	if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return null;
	return Math.round((end - start) / 60_000);
}

export function formatTotalMinutes(minutes: number) {
	if (minutes <= 0) return "0m";
	const hours = Math.floor(minutes / 60);
	const rest = minutes % 60;
	if (hours === 0) return `${rest}m`;
	return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

export function percentChange(current: number, previous: number) {
	if (previous <= 0) return null;
	return Math.round(((current - previous) / previous) * 100);
}

export function presetLabel(preset: DateRangePreset) {
	switch (preset) {
		case "7d":
			return "Last 7 days";
		case "30d":
			return "Last 30 days";
		case "90d":
			return "Last 90 days";
		case "all":
			return "All time";
		default: {
			const exhaustive: never = preset;
			return exhaustive;
		}
	}
}

function countBetween(
	meetings: Meeting[],
	start: Date,
	end: Date,
	range: DateRange,
) {
	return meetings.filter((meeting) => {
		const time = new Date(meeting.startedAt).getTime();
		if (time < start.getTime() || time >= end.getTime()) return false;
		return inDateRange(meeting.startedAt, range);
	}).length;
}

export function buildMeetingSeries(
	meetings: Meeting[],
	range: DateRange,
	mode: ChartMode,
	now = new Date(),
): { points: ChartPoint[]; caption: string } {
	const endDay = startOfDay(range.end.getTime() > now.getTime() ? now : range.end);
	switch (mode) {
		case "weekly": {
			const requestedStart = range.start
				? startOfWeek(range.start)
				: startOfWeek(addDays(endDay, -7 * 11));
			const points: ChartPoint[] = [];
			let cursor = requestedStart;
			while (cursor <= endDay) {
				const next = addDays(cursor, 7);
				points.push({
					label: shortDay(cursor),
					count: countBetween(meetings, cursor, next, range),
				});
				cursor = next;
			}
			const trimmed = points.slice(-12);
			return {
				points: trimmed,
				caption:
					points.length > trimmed.length
						? "Latest 12 weeks in this range"
						: "Meetings by week",
			};
		}
		case "monthly": {
			const requestedStart = range.start
				? startOfMonth(range.start)
				: startOfMonth(addMonths(endDay, -11));
			const points: ChartPoint[] = [];
			let cursor = requestedStart;
			const last = startOfMonth(endDay);
			while (cursor <= last) {
				const next = addMonths(cursor, 1);
				points.push({
					label: MONTHS[cursor.getMonth()] ?? "",
					count: countBetween(meetings, cursor, next, range),
				});
				cursor = next;
			}
			const trimmed = points.slice(-12);
			return {
				points: trimmed,
				caption:
					points.length > trimmed.length
						? "Latest 12 months in this range"
						: "Meetings by month",
			};
		}
		default: {
			const exhaustive: never = mode;
			return exhaustive;
		}
	}
}

export function noteWasGenerated(note: MeetingNoteListItem) {
	return note.content.summary.trim().length > 0;
}
