import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "@livekit/components-styles";
import "@livekit/components-styles/prefabs";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
	title: "TalkTrack",
	description: "Live transcripts and action items for every call.",
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="en" className={inter.variable}>
			<body className="bg-background font-sans text-foreground antialiased">
				<AppProviders>{children}</AppProviders>
			</body>
		</html>
	);
}