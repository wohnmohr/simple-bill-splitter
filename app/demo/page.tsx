import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { SiteNav } from "@/components/Landing/SiteNav";
import { SiteFooter } from "@/components/Landing/SiteFooter";
import { JsonLd } from "@/components/UI/JsonLd";
import { TrackedLink } from "@/components/UI/TrackedLink";
import { videoLd } from "@/lib/jsonLd";
import {
	PROMO_VIDEO_DURATION,
	PROMO_VIDEO_LABEL,
	PROMO_VIDEO_POSTER,
	PROMO_VIDEO_PUBLISHED,
	PROMO_VIDEO_SRC,
} from "@/content/promoVideo";

const TITLE = "SplitBiller demo: split a bill and settle up in 40 seconds";
const DESCRIPTION =
	"Watch SplitBiller in 40 seconds: see who owes whom, pay back by UPI, share an encrypted group, join without your name, and send a split link.";

// The video's own watch page: the homepage shows the same clip as supporting content,
// which Google won't index as a video ("Video isn't on a watch page").
export const metadata: Metadata = {
	title: TITLE,
	description: DESCRIPTION,
	alternates: { canonical: "/demo" },
	openGraph: { title: TITLE, description: DESCRIPTION, type: "video.other", videos: [PROMO_VIDEO_SRC], images: [PROMO_VIDEO_POSTER] },
};

const SCENES = [
	"Add a few expenses and see who owes whom, in the fewest payments.",
	"Pay someone back by UPI with the amount already filled in.",
	"Share the group: it's encrypted end to end, so only people with the link can read it.",
	"Friends join the group without giving their name.",
	"Pick a theme for the group.",
	"Send a one-off split link, or use one of the free calculators.",
];

export default function DemoPage() {
	return (
		<main className="page-shell min-h-screen bg-paper text-ink">
			<JsonLd
				data={videoLd({
					name: TITLE,
					description: DESCRIPTION,
					src: PROMO_VIDEO_SRC,
					thumbnail: PROMO_VIDEO_POSTER,
					uploadDate: PROMO_VIDEO_PUBLISHED,
					duration: PROMO_VIDEO_DURATION,
				})}
			/>
			<SiteNav />

			<div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
				<h1 className="font-display text-[clamp(2rem,5vw,3rem)] font-semibold leading-[1.1]">SplitBiller in 40 seconds</h1>
				<div className="surface mt-6 overflow-hidden shadow-raised">
					<video
						className="block aspect-video w-full bg-paper"
						src={PROMO_VIDEO_SRC}
						poster={PROMO_VIDEO_POSTER}
						width={1280}
						height={720}
						controls
						playsInline
						preload="metadata"
						aria-label={PROMO_VIDEO_LABEL}
					/>
				</div>

				<h2 className="mt-10 text-xl font-bold">What you&apos;ll see</h2>
				<ol className="mt-3 list-decimal space-y-2 pl-5 text-ink-soft">
					{SCENES.map((s) => (
						<li key={s}>{s}</li>
					))}
				</ol>

				<TrackedLink
					href="/dashboard"
					location="demo_start_group"
					className="btn-primary mt-8"
				>
					Start a group, free <ArrowRight className="h-4 w-4" />
				</TrackedLink>
				<p className="mt-3 text-sm text-ink-muted">No signup. Your group stays on your phone until you share it.</p>
			</div>

			<SiteFooter />
		</main>
	);
}
