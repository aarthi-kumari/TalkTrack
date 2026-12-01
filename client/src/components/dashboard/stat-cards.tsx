import type { LucideIcon } from "lucide-react";
import { CheckSquare, Clock, FileText, Video } from "lucide-react";

import { QueryError } from "@/components/dashboard/query-error";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type StatCardProps = {
	label: string;
	value: string;
	icon: LucideIcon;
	trend: number | null;
	loading: boolean;
};

function StatCard({ label, value, icon: Icon, trend, loading }: StatCardProps) {
	return (
		<div className="rounded-xl border bg-card p-4 shadow-sm">
			<div className="flex items-center justify-between gap-3">
				<p className="text-sm text-muted-foreground">{label}</p>
				<span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
					<Icon className="size-4" />
				</span>
			</div>
			{loading ? (
				<Skeleton className="mt-3 h-8 w-20" />
			) : (
				<p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
			)}
			{!loading && trend !== null ? (
				<p
					className={cn(
						"mt-1 text-xs",
						trend >= 0 ? "text-primary" : "text-muted-foreground",
					)}
				>
					{trend > 0 ? "+" : ""}
					{trend}% vs prior period
				</p>
			) : (
				<span className="mt-1 block h-4" />
			)}
		</div>
	);
}

type StatCardsProps = {
	meetings: string;
	duration: string;
	actionItems: string;
	notes: string;
	trends: {
		meetings: number | null;
		duration: number | null;
		actionItems: number | null;
		notes: number | null;
	};
	loadingMeetings: boolean;
	loadingActions: boolean;
	loadingNotes: boolean;
	meetingsError: boolean;
	actionsError: boolean;
	notesError: boolean;
	onRetryMeetings: () => void;
	onRetryActions: () => void;
	onRetryNotes: () => void;
};

export function StatCards({
	meetings,
	duration,
	actionItems,
	notes,
	trends,
	loadingMeetings,
	loadingActions,
	loadingNotes,
	meetingsError,
	actionsError,
	notesError,
	onRetryMeetings,
	onRetryActions,
	onRetryNotes,
}: StatCardsProps) {
	return (
		<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
			{meetingsError ? (
				<div className="sm:col-span-2">
					<QueryError
						message="Couldn't load meetings."
						onRetry={onRetryMeetings}
					/>
				</div>
			) : (
				<>
					<StatCard
						label="Total meetings"
						value={meetings}
						icon={Video}
						trend={trends.meetings}
						loading={loadingMeetings}
					/>
					<StatCard
						label="Total meeting duration"
						value={duration}
						icon={Clock}
						trend={trends.duration}
						loading={loadingMeetings}
					/>
				</>
			)}
			{actionsError ? (
				<QueryError
					message="Couldn't load action items."
					onRetry={onRetryActions}
				/>
			) : (
				<StatCard
					label="Action items"
					value={actionItems}
					icon={CheckSquare}
					trend={trends.actionItems}
					loading={loadingActions}
				/>
			)}
			{notesError ? (
				<QueryError message="Couldn't load notes." onRetry={onRetryNotes} />
			) : (
				<StatCard
					label="AI notes generated"
					value={notes}
					icon={FileText}
					trend={trends.notes}
					loading={loadingNotes}
				/>
			)}
		</div>
	);
}
