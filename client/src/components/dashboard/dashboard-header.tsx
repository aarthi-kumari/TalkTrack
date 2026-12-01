"use client";

import { useUser } from "@clerk/nextjs";
import { Search } from "lucide-react";

import { CreateMeetingDialog } from "@/components/dashboard/CreateMeetingDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	presetLabel,
	type DateRangePreset,
} from "@/components/dashboard/dashboard-model";
import { useUserStore } from "@/stores/user-store";

const presets: DateRangePreset[] = ["7d", "30d", "90d", "all"];

type DashboardHeaderProps = {
	query: string;
	onQueryChange: (value: string) => void;
	preset: DateRangePreset;
	onPresetChange: (preset: DateRangePreset) => void;
};

export function DashboardHeader({
	query,
	onQueryChange,
	preset,
	onPresetChange,
}: DashboardHeaderProps) {
	const { user } = useUser();
	const { dbUser } = useUserStore();
	const name = dbUser?.name?.trim() || user?.firstName || null;

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
				<div>
					<h1 className="text-2xl font-semibold">
						{name ? `Welcome back, ${name}` : "Welcome back"}
					</h1>
					<p className="mt-1 text-sm text-muted-foreground">
						Meetings, notes, and action items for your account.
					</p>
				</div>
				<CreateMeetingDialog
					trigger={
						<Button className="h-9 text-sm font-medium">New meeting</Button>
					}
				/>
			</div>
			<div className="flex flex-col gap-3 lg:flex-row lg:items-center">
				<div className="relative min-w-0 flex-1">
					<Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
					<Input
						value={query}
						onChange={(event) => onQueryChange(event.target.value)}
						placeholder="Search meetings and notes"
						aria-label="Search meetings and notes"
						className="h-9 pl-9"
					/>
				</div>
				<label className="flex items-center gap-2 text-sm text-muted-foreground">
					<span className="sr-only">Date range</span>
					<select
						value={preset}
						onChange={(event) =>
							onPresetChange(event.target.value as DateRangePreset)
						}
						className="h-9 rounded-md border bg-background px-3 text-sm text-foreground"
					>
						{presets.map((value) => (
							<option key={value} value={value}>
								{presetLabel(value)}
							</option>
						))}
					</select>
				</label>
			</div>
		</div>
	);
}
