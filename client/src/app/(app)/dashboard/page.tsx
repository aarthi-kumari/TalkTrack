"use client";

import { CreateMeetingDialog } from "@/components/dashboard/CreateMeetingDialog";
import { LatestNotes } from "@/components/dashboard/latest-notes";
import { LiveMeetingBanner } from "@/components/dashboard/live-meeting-banner";
import { OpenActionItems } from "@/components/dashboard/open-action-items";
import { RecentMeetings } from "@/components/dashboard/RecentMeetings";
import { Button } from "@/components/ui/button";
import { useUserStore } from "@/stores/user-store";

export default function DashboardPage() {
	const { isSyncing, syncError } = useUserStore();

	return (
		<div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8">
			<div className="flex items-center justify-between gap-3">
				<h1 className="text-2xl font-semibold">Overview</h1>
				<CreateMeetingDialog
					trigger={
						<Button className="h-9 text-sm font-medium">New meeting</Button>
					}
				/>
			</div>

			{isSyncing ? (
				<p className="mt-4 text-sm text-muted-foreground">Syncing account…</p>
			) : null}
			{syncError ? (
				<div className="mt-4 rounded-md border bg-muted px-4 py-3 text-sm text-muted-foreground">
					Couldn&apos;t sync your account.
				</div>
			) : null}

			<div className="mt-6 flex flex-col gap-6">
				<LiveMeetingBanner />
				<div className="grid grid-cols-1 gap-6 md:grid-cols-3">
					<div className="md:col-span-2">
						<RecentMeetings />
					</div>
					<div className="flex flex-col gap-6">
						<OpenActionItems />
						<LatestNotes />
					</div>
				</div>
			</div>
		</div>
	);
}
