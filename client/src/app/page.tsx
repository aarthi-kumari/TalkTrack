import Link from "next/link";

import { HomeAuthRedirect } from "@/components/home-auth-redirect";
import { TalkTrackLogo } from "@/components/layout/talktrack-logo";
import { Button } from "@/components/ui/button";

const features = [
	{
		title: "Live transcript",
		description: "Captions appear while people are still talking.",
		image: "/home/feature-transcript.jpg",
	},
	{
		title: "Action items",
		description: "Tasks from the call land in a list you can open later.",
		image: "/home/feature-actions.jpg",
	},
	{
		title: "Meeting notes",
		description: "A summary, decisions, and key points after the room ends.",
		image: "/home/feature-notes.jpg",
	},
	{
		title: "In-room assistant",
		description: "Ask @AI in chat without leaving the meeting.",
		image: "/home/feature-assistant.jpg",
	},
	{
		title: "Room chat",
		description: "Messages stay with the meeting, with presence and typing.",
		image: "/home/feature-chat.jpg",
	},
	{
		title: "Video meetings",
		description: "Start a room and share the ID so others can join.",
		image: "/home/feature-video.jpg",
	},
];

export default function HomePage() {
	return (
		<>
			<HomeAuthRedirect />
			<div className="flex min-h-screen flex-col bg-[#eef1f6] text-foreground">
				<header className="flex items-center justify-between px-6 py-4 sm:px-10">
					<TalkTrackLogo />
					<Button asChild variant="outline" className="bg-white">
						<Link href="/sign-in">Sign in</Link>
					</Button>
				</header>

				<main className="flex flex-1 flex-col">
					<section className="mx-auto w-full max-w-6xl px-6 py-10 sm:px-10 lg:py-16">
						<div className="max-w-xl">
							<h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
								TalkTrack
							</h1>
							<p className="mt-4 text-lg leading-relaxed text-muted-foreground">
								Live transcripts while the call is happening.
								<br />
								Action items and notes when it ends.
							</p>
							<div className="mt-8 flex flex-wrap gap-3">
								<Button asChild size="lg" className="rounded-full px-5">
									<Link href="/sign-in">Sign in</Link>
								</Button>
								<Button
									asChild
									size="lg"
									variant="outline"
									className="rounded-full bg-white px-5"
								>
									<Link href="/sign-up">Sign up</Link>
								</Button>
							</div>
						</div>
					</section>

					<section
						aria-label="Features"
						className="mx-auto grid w-full max-w-6xl gap-4 px-6 pb-16 sm:grid-cols-2 sm:px-10 lg:grid-cols-3"
					>
						{features.map((feature) => (
							<article
								key={feature.title}
								className="overflow-hidden rounded-2xl border bg-white shadow-sm"
							>
								<img
									src={feature.image}
									alt=""
									className="h-44 w-full bg-[#f4f4f5] object-contain"
								/>
								<div className="p-5">
									<h2 className="text-base font-semibold">{feature.title}</h2>
									<p className="mt-1 text-sm leading-relaxed text-muted-foreground">
										{feature.description}
									</p>
								</div>
							</article>
						))}
					</section>
				</main>

				<footer className="border-t border-black/5 px-6 py-4 text-center text-sm text-muted-foreground">
					<a
						href="https://github.com/aarthi-kumari/TalkTrack"
						className="underline-offset-4 hover:text-foreground hover:underline"
					>
						GitHub
					</a>
					<span aria-hidden="true"> · </span>
					<span>aarthi-kumari</span>
				</footer>
			</div>
		</>
	);
}