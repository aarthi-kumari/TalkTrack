import { SignIn } from "@clerk/nextjs";

import { TalkTrackLogo } from "@/components/layout/talktrack-logo";

const clerkAppearance = {
	variables: { fontFamily: "inherit" },
	elements: {
		headerTitle: "sr-only",
		headerSubtitle: "sr-only",
	},
};

export default function Page() {
	return (
		<div className="flex min-h-screen flex-col items-center justify-center gap-6 px-6">
			<TalkTrackLogo size="lg" />
			<SignIn appearance={clerkAppearance} />
		</div>
	);
}