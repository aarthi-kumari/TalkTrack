"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { useMeetingsQuery } from "@/hooks/use-dashboard-queries";
import { participantLabel } from "@/lib/meeting-display";

export function LiveMeetingBanner() {
	const meetingsQuery = useMeetingsQuery();
	const live = (meetingsQuery.data ?? []).find((meeting) => !meeting.endedAt);
	if (!live) return null;

	const count = live.participantCount ?? 0;

	return (
		<div className="flex flex-col gap-3 rounded-md border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
			<div className="min-w-0">
				<p className="truncate font-medium">{live.title}</p>
				<p className="text-sm text-muted-foreground">{participantLabel(count)}</p>
			</div>
			<Button
				asChild
				variant="outline"
				className="h-9 shrink-0 text-sm font-medium"
			>
				<Link href={`/meet/${live.roomId}`}>Rejoin</Link>
			</Button>
		</div>
	);
}
