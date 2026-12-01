"use client";

import { useState } from "react";

import { DashboardCard } from "@/components/dashboard/dashboard-card";
import {
	type ChartMode,
	type ChartPoint,
} from "@/components/dashboard/dashboard-model";
import { QueryError } from "@/components/dashboard/query-error";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type MeetingActivityChartProps = {
	points: ChartPoint[];
	caption: string;
	mode: ChartMode;
	onModeChange: (mode: ChartMode) => void;
	loading: boolean;
	error: boolean;
	onRetry: () => void;
};

const modes: ChartMode[] = ["weekly", "monthly"];

function modeLabel(mode: ChartMode) {
	switch (mode) {
		case "weekly":
			return "Weekly";
		case "monthly":
			return "Monthly";
		default: {
			const exhaustive: never = mode;
			return exhaustive;
		}
	}
}

export function MeetingActivityChart({
	points,
	caption,
	mode,
	onModeChange,
	loading,
	error,
	onRetry,
}: MeetingActivityChartProps) {
	const [active, setActive] = useState<number | null>(null);
	const max = Math.max(1, ...points.map((point) => point.count));
	const ticks = [...new Set([0, Math.ceil(max / 2), max])];
	const width = 640;
	const height = 220;
	const pad = { top: 16, right: 12, bottom: 28, left: 28 };
	const innerWidth = width - pad.left - pad.right;
	const innerHeight = height - pad.top - pad.bottom;

	function xAt(index: number) {
		if (points.length <= 1) return pad.left + innerWidth / 2;
		return pad.left + (index / (points.length - 1)) * innerWidth;
	}

	function yAt(count: number) {
		return pad.top + innerHeight - (count / max) * innerHeight;
	}

	const line = points
		.map((point, index) => `${index === 0 ? "M" : "L"} ${xAt(index)} ${yAt(point.count)}`)
		.join(" ");
	const area =
		points.length > 0
			? `${line} L ${xAt(points.length - 1)} ${pad.top + innerHeight} L ${xAt(0)} ${pad.top + innerHeight} Z`
			: "";
	const activePoint = active === null ? null : points[active];

	return (
		<DashboardCard
			title="Meeting activity"
			action={
				<div className="flex gap-1" role="group" aria-label="Chart period">
					{modes.map((value) => (
						<Button
							key={value}
							type="button"
							variant="ghost"
							className={cn(
								"h-8 px-2.5 text-xs",
								mode === value
									? "bg-muted font-medium text-foreground hover:bg-muted"
									: "font-normal text-muted-foreground hover:bg-muted/60",
							)}
							onClick={() => onModeChange(value)}
						>
							{modeLabel(value)}
						</Button>
					))}
				</div>
			}
		>
			<div className="px-4 py-4">
				{loading ? (
					<Skeleton className="h-56 w-full" />
				) : error ? (
					<QueryError message="Couldn't load meetings." onRetry={onRetry} />
				) : points.length === 0 || points.every((point) => point.count === 0) ? (
					<p className="py-16 text-center text-sm text-muted-foreground">
						No meetings in this period.
					</p>
				) : (
					<div>
						<p className="mb-2 text-xs text-muted-foreground">{caption}</p>
						<div className="relative">
							<svg
								viewBox={`0 0 ${width} ${height}`}
								className="h-56 w-full"
								role="img"
								aria-label="Meetings over time"
							>
								{ticks.map((tick) => (
									<g key={tick}>
										<line
											x1={pad.left}
											x2={width - pad.right}
											y1={yAt(tick)}
											y2={yAt(tick)}
											className="stroke-border"
										/>
										<text
											x={4}
											y={yAt(tick) + 4}
											className="fill-muted-foreground text-[10px]"
										>
											{tick}
										</text>
									</g>
								))}
								<path d={area} className="fill-primary/10" />
								<path
									d={line}
									className="fill-none stroke-primary"
									strokeWidth="2"
									strokeLinejoin="round"
									strokeLinecap="round"
								/>
								{points.map((point, index) => (
									<g key={`${point.label}-${index}`}>
										<circle
											cx={xAt(index)}
											cy={yAt(point.count)}
											r={active === index ? 5 : 3.5}
											className="fill-primary"
										/>
										<circle
											cx={xAt(index)}
											cy={yAt(point.count)}
											r="12"
											className="fill-transparent"
											onMouseEnter={() => setActive(index)}
											onMouseLeave={() => setActive(null)}
										>
											<title>
												{point.label}: {point.count}{" "}
												{point.count === 1 ? "meeting" : "meetings"}
											</title>
										</circle>
										<text
											x={xAt(index)}
											y={height - 6}
											textAnchor="middle"
											className="fill-muted-foreground text-[10px]"
										>
											{points.length > 8 && index % 2 === 1 ? "" : point.label}
										</text>
									</g>
								))}
							</svg>
							{activePoint && active !== null ? (
								<div
									className="pointer-events-none absolute rounded-md border bg-popover px-2 py-1 text-xs shadow-sm"
									style={{
										left: `${(xAt(active) / width) * 100}%`,
										top: `${(yAt(activePoint.count) / height) * 100}%`,
										transform: "translate(-50%, -130%)",
									}}
								>
									{activePoint.label}: {activePoint.count}{" "}
									{activePoint.count === 1 ? "meeting" : "meetings"}
								</div>
							) : null}
						</div>
					</div>
				)}
			</div>
		</DashboardCard>
	);
}
