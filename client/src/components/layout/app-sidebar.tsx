"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckSquare, FileText, LayoutDashboard, Video } from "lucide-react";

import { CreateMeetingDialog } from "@/components/dashboard/CreateMeetingDialog";
import { JoinMeetingDialog } from "@/components/layout/join-meeting-dialog";
import { TalkTrackLogo } from "@/components/layout/talktrack-logo";
import { cn } from "@/lib/utils";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";

const navItems = [
	{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
	{ href: "/meetings", label: "Meetings", icon: Video },
	{ href: "/notes", label: "Notes", icon: FileText },
	{ href: "/action-items", label: "Action items", icon: CheckSquare },
];

export function AppSidebar() {
	const pathname = usePathname();

	return (
		<Sidebar>
			<SidebarHeader className="px-3">
				<Link href="/dashboard" className="flex items-center px-2 py-1">
					<TalkTrackLogo />
				</Link>
			</SidebarHeader>

			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupContent className="flex flex-col gap-2 px-3">
						<CreateMeetingDialog />
						<JoinMeetingDialog />
					</SidebarGroupContent>
				</SidebarGroup>

				<SidebarGroup>
					<SidebarGroupContent>
						<SidebarMenu className="gap-1 px-3">
							{navItems.map((item) => {
								const active =
									pathname === item.href ||
									(item.href !== "/dashboard" &&
										pathname.startsWith(item.href));
								return (
									<SidebarMenuItem key={item.href}>
										<SidebarMenuButton
											asChild
											isActive={active}
											className={cn(
												"h-9 rounded-md",
												active
													? "bg-muted font-medium text-foreground hover:bg-muted data-active:bg-muted data-active:font-medium data-active:text-foreground [&_svg]:text-primary"
													: "font-normal text-muted-foreground hover:bg-muted/60 hover:text-foreground data-active:bg-transparent",
											)}
										>
											<Link href={item.href}>
												<item.icon />
												<span>{item.label}</span>
											</Link>
										</SidebarMenuButton>
									</SidebarMenuItem>
								);
							})}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>

			<SidebarFooter className="px-3">
				<UserButton
					showName
					appearance={{
						elements: {
							userButtonBox: "w-full justify-start",
							userButtonOuterIdentifier:
								"text-sm font-medium text-foreground",
						},
					}}
				/>
			</SidebarFooter>
		</Sidebar>
	);
}
