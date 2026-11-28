"use client";

import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { DeleteEndedMeetingButton } from "@/components/dashboard/DeleteEndedMeetingButton";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Meeting } from "@/lib/api";
import { copyMeetingLink } from "@/lib/meeting-link";
import { useUserStore } from "@/stores/user-store";

type MeetingActionsProps = {
	meeting: Meeting;
};

export function MeetingActions({ meeting }: MeetingActionsProps) {
	const router = useRouter();
	const { dbUser } = useUserStore();
	const [deleteOpen, setDeleteOpen] = useState(false);
	const canDelete = Boolean(meeting.endedAt) && dbUser?.id === meeting.hostId;

	async function copyLink() {
		const copied = await copyMeetingLink(meeting.roomId);
		if (copied) {
			toast.success("Room link copied");
			return;
		}
		toast.error("Couldn't copy the room link.");
	}

	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button
						type="button"
						variant="ghost"
						className="h-9 w-9 text-muted-foreground"
						aria-label={`Actions for ${meeting.title}`}
						onClick={(event) => event.stopPropagation()}
					>
						<MoreHorizontal />
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="shadow-none">
					<DropdownMenuItem
						onSelect={() => router.push(`/notes/${meeting.id}`)}
					>
						Open notes
					</DropdownMenuItem>
					<DropdownMenuItem onSelect={() => void copyLink()}>
						Copy room link
					</DropdownMenuItem>
					{canDelete ? (
						<DropdownMenuItem
							variant="destructive"
							onSelect={() => setDeleteOpen(true)}
						>
							Delete
						</DropdownMenuItem>
					) : null}
				</DropdownMenuContent>
			</DropdownMenu>
			{canDelete ? (
				<DeleteEndedMeetingButton
					meetingId={meeting.id}
					hostId={meeting.hostId}
					endedAt={meeting.endedAt}
					title={meeting.title}
					open={deleteOpen}
					onOpenChange={setDeleteOpen}
					showTrigger={false}
				/>
			) : null}
		</>
	);
}
