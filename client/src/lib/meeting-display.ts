import type { Meeting } from "@/lib/api";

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

export function formatDate(iso: string): string {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return "-";
	const minutes = String(date.getMinutes()).padStart(2, "0");
	return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}, ${date.getHours()}:${minutes}`;
}

export function formatMeetingDate(iso: string, now = new Date()): string {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return "-";

	const startOfDay = (value: Date) =>
		new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
	const dayDiff = Math.round(
		(startOfDay(now) - startOfDay(date)) / 86_400_000,
	);
	if (dayDiff === 0) return "Today";
	if (dayDiff === 1) return "Yesterday";

	return date.toLocaleDateString(undefined, {
		month: "short",
		day: "numeric",
		year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
	});
}

export function formatMeetingDuration(meeting: Pick<Meeting, "startedAt" | "endedAt">): string {
	if (!meeting.startedAt || !meeting.endedAt) return "-";
	const start = new Date(meeting.startedAt).getTime();
	const end = new Date(meeting.endedAt).getTime();
	if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return "-";
	const minutes = Math.round((end - start) / 60_000);
	if (minutes < 60) return `${minutes}m`;
	const hours = Math.floor(minutes / 60);
	const rest = minutes % 60;
	return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

export function meetingStatusLabel(meeting: Pick<Meeting, "endedAt">): "Live" | "Ended" {
	return meeting.endedAt ? "Ended" : "Live";
}

export function participantLabel(count: number): string {
	return count === 1 ? "1 participant" : `${count} participants`;
}
