import Link from "next/link";
import {
	CalendarDays,
	CheckSquare,
	CirclePlus,
	FileText,
	Video,
} from "lucide-react";

import { CreateMeetingDialog } from "@/components/dashboard/CreateMeetingDialog";
import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { JoinMeetingDialog } from "@/components/layout/join-meeting-dialog";
import { Button } from "@/components/ui/button";

const linkClass =
	"h-9 w-full justify-start text-sm font-medium";

export function QuickActions() {
	return (
		<DashboardCard title="Quick actions">
			<div className="flex flex-col gap-2 p-4">
				<CreateMeetingDialog
					trigger={
						<Button variant="outline" className={linkClass}>
							<Video />
							Start a meeting
						</Button>
					}
				/>
				<JoinMeetingDialog
					trigger={
						<Button variant="outline" className={linkClass}>
							<CirclePlus />
							Join a meeting
						</Button>
					}
				/>
				<Button asChild variant="outline" className={linkClass}>
					<Link href="/meetings">
						<CalendarDays />
						View all meetings
					</Link>
				</Button>
				<Button asChild variant="outline" className={linkClass}>
					<Link href="/notes">
						<FileText />
						View notes
					</Link>
				</Button>
				<Button asChild variant="outline" className={linkClass}>
					<Link href="/action-items">
						<CheckSquare />
						Manage action items
					</Link>
				</Button>
			</div>
		</DashboardCard>
	);
}
