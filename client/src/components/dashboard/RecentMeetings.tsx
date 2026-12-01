"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { QueryError } from "@/components/dashboard/query-error";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Meeting } from "@/lib/api";
import {
	formatDate,
	formatMeetingDuration,
	meetingStatusLabel,
	participantLabel,
} from "@/lib/meeting-display";

type RecentMeetingsProps = {
	meetings: Meeting[];
	loading: boolean;
	error: boolean;
	onRetry: () => void;
};

export function RecentMeetings({
	meetings,
	loading,
	error,
	onRetry,
}: RecentMeetingsProps) {
	const router = useRouter();
	const latest = (meetings ?? []).slice(0, 5);

	return (
		<DashboardCard
			title="Recent meetings"
			action={
				<Link href="/meetings" className="text-sm font-medium text-primary">
					View all
				</Link>
			}
		>
			{loading ? (
				<div className="flex flex-col gap-2 p-4">
					<Skeleton className="h-14 w-full" />
					<Skeleton className="h-14 w-full" />
					<Skeleton className="h-14 w-full" />
				</div>
			) : error ? (
				<div className="p-4">
					<QueryError message="Couldn't load meetings." onRetry={onRetry} />
				</div>
			) : latest.length === 0 ? (
				<p className="px-4 py-10 text-center text-sm text-muted-foreground">
					No meetings in this period.
				</p>
			) : (
				<ul>
					{latest.map((meeting) => {
						const participants =
							typeof meeting.participantCount === "number" &&
							meeting.participantCount > 0
								? participantLabel(meeting.participantCount)
								: null;
						const host = meeting.host?.name;
						return (
							<li key={meeting.id} className="border-b last:border-0">
								<button
									type="button"
									className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left hover:bg-muted/50"
									onClick={() => router.push(`/notes/${meeting.id}`)}
								>
									<div className="min-w-0">
										<p className="truncate text-sm font-medium">
											{meeting.title}
										</p>
										<p className="mt-1 text-sm text-muted-foreground">
											{formatDate(meeting.startedAt)}
											{" · "}
											{formatMeetingDuration(meeting)}
											{participants ? ` · ${participants}` : ""}
											{host ? ` · Hosted by ${host}` : ""}
										</p>
									</div>
									<Badge
										variant="secondary"
										className={
											meeting.endedAt
												? "bg-muted text-muted-foreground"
												: "bg-primary/10 text-primary"
										}
									>
										{meetingStatusLabel(meeting)}
									</Badge>
								</button>
							</li>
						);
					})}
				</ul>
			)}
		</DashboardCard>
	);
}
