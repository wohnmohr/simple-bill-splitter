// The homepage promo video, shared by its player and its watch page (/demo).
// Source: brag-output/whats-new (re-render there, then re-encode; see its brag-plan.md).

/** Served from our own CDN with the page (2 MB, 720p). Set NEXT_PUBLIC_PROMO_VIDEO_URL to host it elsewhere. */
export const PROMO_VIDEO_SRC = process.env.NEXT_PUBLIC_PROMO_VIDEO_URL || "/promo/splitbiller-promo.mp4";
export const PROMO_VIDEO_POSTER = "/promo/splitbiller-promo-poster.jpg";
export const PROMO_VIDEO_LABEL =
	"SplitBiller in 40 seconds: who owes whom, paying by UPI, end-to-end encrypted shared groups, joining without your name, group themes, split links and free tools";
/** For the watch page's structured data: the current cut (rebrand) and its length. */
export const PROMO_VIDEO_PUBLISHED = "2026-10-30T12:19:41+05:30";
export const PROMO_VIDEO_DURATION = "PT42S";
