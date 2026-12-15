/**
 * The public roadmap at /roadmap. Edit freely: move an item from NEXT to
 * SHIPPED when it lands. Keep the request form's "Which of these…"
 * checkboxes in Tally (form REQUEST_FORM_ID) in step with NEXT and LATER.
 */

export type RoadmapIcon = "repeat" | "scan" | "globe" | "download" | "languages" | "type";

export type PlannedItem = { title: string; body: string; icon: RoadmapIcon };
export type ShippedItem = { title: string; href: string };

/** Being designed or built now. */
export const NEXT: PlannedItem[] = [
	{
		icon: "download",
		title: "SplitBiller on Google Play, with a widget",
		body: "Install it from the Play Store, and see what you owe and get back on your home screen, with a one-tap Add expense.",
	},
	{
		icon: "scan",
		title: "Scan paper restaurant bills",
		body: "Take a photo of a printed bill at the table and SplitBiller fills in the items, the way it reads app screenshots today.",
	},
	{
		icon: "download",
		title: "Export a group",
		body: "Download every expense and settlement as a spreadsheet or a PDF.",
	},
];

/** On the list, after NEXT. */
export const LATER: PlannedItem[] = [
	{
		icon: "globe",
		title: "Trips in more than one currency",
		body: "Add expenses in dollars, euros or baht on a trip abroad, and settle up in rupees.",
	},
	{
		icon: "languages",
		title: "Hindi and more Indian languages",
		body: "SplitBiller in the language your group actually talks in.",
	},
];

/** Most recent first. */
export const SHIPPED: { month: string; items: ShippedItem[] }[] = [
	{
		month: "December 2026",
		items: [
			{ title: "Join a group and add your first expense, or turn on alerts, in one tap", href: "/dashboard" },
			{ title: "Watch the 40-second demo on its own page", href: "/demo" },
			{ title: "Group awards that change hands as you split, a settle streak, and a story card to share when everyone has paid", href: "/dashboard" },
			{ title: "Send the first split to your group chat in one tap", href: "/dashboard" },
			{ title: "Typed bills understand “each had 25” and ask which one is you", href: "/" },
			{ title: "See a bill typed as one sentence turn into a group, right on the home page", href: "/" },
			{ title: "GST calculator uses the new 5%, 18% and 40% slabs, and four tools gained worked examples", href: "/gst-calculator" },
		],
	},
	{
		month: "November 2026",
		items: [
			{ title: "Secret Santa: turn the draw into a group for the party costs", href: "/secret-santa-generator" },
		],
	},
	{
		month: "October 2026",
		items: [
			{ title: "Move your groups from another browser: paste your recovery link or a group link", href: "/dashboard" },
			{ title: "A privacy policy that spells out what we store and what we never see", href: "/privacy" },
			{ title: "Split rent by room size: a fair-rent calculator with a worked example", href: "/split-rent-by-room-size" },
			{ title: "Clearer balances: settled people say Settled, and payments sit apart from expenses", href: "/dashboard" },
			{ title: "Deleting anything asks first, and Undo is still there after", href: "/dashboard" },
			{ title: "Add an expense from your home screen, or share a bill screenshot straight into the scanner", href: "/dashboard" },
			{ title: "A nudge for money still owed in quiet groups, with one tap to remind", href: "/dashboard" },
			{ title: "What you owe and get back across all your groups, on one line", href: "/dashboard" },
			{ title: "Your name is remembered on your phone, so new groups start with you", href: "/dashboard" },
			{ title: "Friends at the table join by scanning a QR code", href: "/features#sync" },
			{ title: "Rename a group", href: "/dashboard" },
			{ title: "Add everyone at once: type their names separated by commas", href: "/dashboard" },
			{ title: "Joining a group opens on what you owe, and every expense shows your share", href: "/features#sync" },
			{ title: "Mark all payments paid in one tap, with one Undo", href: "/features#settle" },
			{ title: "Open a shared summary and see what you pay first, with a UPI button", href: "/features#sync" },
			{ title: "Split your first bill straight away: the group is made around it, with you in it", href: "/dashboard" },
			{ title: "Alerts when someone adds an expense to a shared group, sent without revealing what changed", href: "/features#sync" },
			{ title: "Back up your groups, end-to-end encrypted, with a recovery link only you hold", href: "/dashboard" },
			{ title: "Split by shares (2:1:1)", href: "/features#expenses" },
			{ title: "Type an expense like a message, read on your phone", href: "/" },
			{ title: "Friends tap what they ate from one link", href: "/split-swiggy-zomato-bill" },
			{ title: "Save any tool's result as a group", href: "/tools" },
			{ title: "More than one person can pay for an expense", href: "/features#expenses" },
			{ title: "Comment on an expense, encrypted like everything else", href: "/features#sync" },
			{ title: "Close a group when everyone is settled, and start the next one with the same people", href: "/features#groups" },
			{ title: "Suggestions for expenses you add often, and a warning for likely duplicates", href: "/features#expenses" },
			{ title: "Monthly expenses for rent, Wi-Fi and subscriptions", href: "/features#expenses" },
			{ title: "After your first expense, send each friend what they owe with their own private link", href: "/features#sync" },
			{ title: "Payment reminders that open the group on what you owe", href: "/features#sync" },
			{ title: "Scan Swiggy, Zomato and Instamart screenshots (beta)", href: "/split-swiggy-zomato-bill" },
			{ title: "Split a bill item by item", href: "/split-swiggy-zomato-bill" },
			{ title: "Split by exact amounts", href: "/features#expenses" },
			{ title: "Install SplitBiller as an app", href: "/features" },
			{ title: "Join a group without giving your name", href: "/features#join" },
			{ title: "A theme for every group", href: "/features#themes" },
			{ title: "End-to-end encrypted shared groups", href: "/features#sync" },
			{ title: "Split links that collect money by UPI", href: "/features#split-links" },
			{ title: "UPI QR codes, Secret Santa and more free tools", href: "/tools" },
		],
	},
];

/** The Tally form for requests and votes on the items above. */
export const REQUEST_FORM_ID = "2EqQQD";
