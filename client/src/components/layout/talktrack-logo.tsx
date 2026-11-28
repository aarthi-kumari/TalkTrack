import { Video } from "lucide-react";

import { cn } from "@/lib/utils";

type TalkTrackLogoProps = {
	size?: "sm" | "lg";
	className?: string;
};

export function TalkTrackLogo({ size = "sm", className }: TalkTrackLogoProps) {
	const compact = size === "sm";

	return (
		<span
			className={cn(
				"inline-flex items-center",
				compact ? "gap-2" : "flex-col gap-3",
				className,
			)}
		>
			<span
				className={cn(
					"inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground",
					compact ? "size-8" : "size-14",
				)}
			>
				<Video className={compact ? "size-4" : "size-7"} />
			</span>
			{compact ? (
				<span className="text-base font-semibold tracking-tight">
					TalkTrack
				</span>
			) : (
				<h1 className="text-4xl font-semibold tracking-tight">TalkTrack</h1>
			)}
		</span>
	);
}
