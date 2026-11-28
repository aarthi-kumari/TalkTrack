"use client";

import { useRouter } from "next/navigation";

import { MeetingActions } from "@/components/meetings/meeting-actions";
import { Badge } from "@/components/ui/badge";
import type { Meeting } from "@/lib/api";
import {
	formatMeetingDate,
	formatMeetingDuration,
	meetingStatusLabel,
} from "@/lib/meeting-display";
import { cn } from "@/lib/utils";

type MeetingsTableProps = {
	meetings: Meeting[];
	actionCount: Map<string, number> | null;
	showMenu?: boolean;
	statusBadge?: boolean;
	dashOnZero?: boolean;
	formatWhen?: (iso: string) => string;
	rowClassName?: string;
};

function StatusBadge({ meeting }: { meeting: Meeting }) {
	if (meeting.endedAt) {
		return (
			<Badge variant="secondary" className="bg-muted text-muted-foreground">
				Ended
			</Badge>
		);
	}
	return (
		<Badge className="bg-primary/10 text-primary">
			<span className="size-1.5 rounded-full bg-primary" />
			Live
		</Badge>
	);
}

function actionItemLabel(
	actionCount: Map<string, number> | null,
	meetingId: string,
	dashOnZero: boolean,
) {
	if (!actionCount) return "-";
	const count = actionCount.get(meetingId) ?? 0;
	if (count === 0 && dashOnZero) return "-";
	return String(count);
}

export function MeetingsTable({
	meetings,
	actionCount,
	showMenu = false,
	statusBadge = false,
	dashOnZero = false,
	formatWhen = formatMeetingDate,
	rowClassName,
}: MeetingsTableProps) {
	const router = useRouter();

	return (
		<div className="overflow-x-auto">
			<table className="w-full min-w-[36rem] text-left text-sm">
				<thead className="border-b bg-muted/50 text-muted-foreground">
					<tr>
						<th className="px-4 py-3 font-medium">Title</th>
						<th className="px-4 py-3 font-medium">Date</th>
						<th className="px-4 py-3 font-medium">Duration</th>
						<th className="px-4 py-3 font-medium">Status</th>
						<th className="px-4 py-3 font-medium">Action items</th>
						{showMenu ? <th className="w-12 px-2 py-3" /> : null}
					</tr>
				</thead>
				<tbody>
					{meetings.map((meeting) => {
						const href = `/notes/${meeting.id}`;
						return (
							<tr
								key={meeting.id}
								tabIndex={0}
								className={cn(
									"cursor-pointer border-b last:border-0 hover:bg-muted/60 focus-visible:bg-muted/60",
									rowClassName,
								)}
								onClick={() => router.push(href)}
								onKeyDown={(event) => {
									if (
										event.key === "Enter" &&
										event.target === event.currentTarget
									) {
										router.push(href);
									}
								}}
							>
								<td className="px-4 py-3 font-medium">{meeting.title}</td>
								<td className="px-4 py-3 text-muted-foreground">
									{formatWhen(meeting.startedAt)}
								</td>
								<td className="px-4 py-3 text-muted-foreground">
									{formatMeetingDuration(meeting)}
								</td>
								<td className="px-4 py-3">
									{statusBadge ? (
										<StatusBadge meeting={meeting} />
									) : (
										meetingStatusLabel(meeting)
									)}
								</td>
								<td className="px-4 py-3 text-muted-foreground">
									{actionItemLabel(actionCount, meeting.id, dashOnZero)}
								</td>
								{showMenu ? (
									<td
										className="px-2 py-1 text-right"
										onClick={(event) => event.stopPropagation()}
									>
										<MeetingActions meeting={meeting} />
									</td>
								) : null}
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
}
