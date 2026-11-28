"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRoomContext } from "@livekit/components-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useApiToken } from "@/hooks/use-api-token";
import { endMeeting, type Meeting } from "@/lib/api";
import { useUserStore } from "@/stores/user-store";

function useEndMeeting(meeting: Meeting | null) {
	const getToken = useApiToken();
	const queryClient = useQueryClient();
	const { dbUser } = useUserStore();
	const [ending, setEnding] = useState(false);
	const isHost = Boolean(
		meeting && dbUser?.id === meeting.hostId && !meeting.endedAt,
	);

	async function end() {
		if (!meeting) return false;
		setEnding(true);
		try {
			const token = await getToken();
			await endMeeting(token, meeting.id);
			void queryClient.invalidateQueries({ queryKey: ["meetings"] });
			void queryClient.invalidateQueries({ queryKey: ["notes"] });
			toast.success("Meeting ended");
			return true;
		} catch {
			toast.error("Couldn't end the meeting.");
			setEnding(false);
			return false;
		}
	}

	return { end, ending, isHost };
}

export function LiveMeetingActions({ meeting }: { meeting: Meeting | null }) {
	const room = useRoomContext();
	const router = useRouter();
	const { end, ending, isHost } = useEndMeeting(meeting);

	function leave() {
		try {
			room.disconnect();
		} catch {
			// The room may already be disconnected.
		}
		router.push("/dashboard");
	}

	async function endAndLeave() {
		const ended = await end();
		if (!ended) return;
		room.disconnect();
		router.push("/dashboard");
	}

	return (
		<>
			{isHost ? (
				<Button
					type="button"
					variant="outline"
					className="h-9 text-sm font-medium"
					disabled={ending}
					onClick={() => void endAndLeave()}
				>
					{ending ? "Ending…" : "End meeting"}
				</Button>
			) : null}
			<Button
				type="button"
				variant="destructive"
				className="h-9 text-sm font-medium"
				onClick={leave}
			>
				Leave
			</Button>
		</>
	);
}

export function PreviewMeetingActions({ meeting }: { meeting: Meeting | null }) {
	const router = useRouter();
	const { end, ending, isHost } = useEndMeeting(meeting);

	function leave() {
		router.push("/dashboard");
	}

	async function endAndLeave() {
		const ended = await end();
		if (!ended) return;
		router.push("/dashboard");
	}

	return (
		<>
			{isHost ? (
				<Button
					type="button"
					variant="outline"
					className="h-9 text-sm font-medium"
					disabled={ending}
					onClick={() => void endAndLeave()}
				>
					{ending ? "Ending…" : "End meeting"}
				</Button>
			) : null}
			<Button
				type="button"
				variant="destructive"
				className="h-9 text-sm font-medium"
				onClick={leave}
			>
				Leave
			</Button>
		</>
	);
}
