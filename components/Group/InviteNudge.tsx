"use client";

import { useEffect, useState } from "react";
import { Check, Link2, MessageCircle, X } from "lucide-react";
import type { Group, GroupSyncLink } from "@/types";
import { MemberAvatar } from "@/components/Group/MemberAvatar";
import { calculateSettlements, minorUnits } from "@/utils/calculations";
import { formatCurrency } from "@/utils/formatting";
import { groupUrl } from "@/utils/groupSync";
import { shownMembers } from "@/utils/identity";
import { groupOweMessage, oweMessage, sendViaWhatsApp } from "@/utils/whatsapp";
import { track, trackError } from "@/lib/analytics";
import { inviteNudgeKey } from "@/utils/shareImport";

const SENDING = "sending";
/** The key in `sent` for the group-chat message (people are keyed by member id). */
const GROUP = "group";

interface InviteNudgeProps {
	group: Group;
	/** Shares the group (turning sync on if it isn't) and returns its link. */
	shareLink: () => Promise<GroupSyncLink>;
	/** The general invite, when nobody owes you yet. */
	onInvite: () => void;
}

/**
 * Once a group has its first expense, asks you to send what's owed to the
 * group chat in one tap: one message, one link, and each person picks who they
 * are. Or each person their own link. "You owe me" gets answered, and the link
 * brings them in. When nobody owes you, it offers the group link.
 * Shown until the card is dismissed, once per group; for a group that was
 * already shared, only once you send from it. Its first Send turns sync on, so
 * that is saved: after a reload the card is still there for everyone else.
 */
export const InviteNudge = ({ group, shareLink, onInvite }: InviteNudgeProps) => {
	/** What this device saved for the card: nothing yet, SENDING, or done with ("dismissed", "imported"). */
	const [mark, setMark] = useState<string | null>("dismissed");
	/**
	 * Who you tapped Send for on this visit ("group" for the group chat): "sent", or "copied" on a computer.
	 * We can't tell if WhatsApp actually sent it, so each button offers to send again.
	 */
	const [sent, setSent] = useState<Record<string, "sent" | "copied">>({});

	const owed = group.meId ? calculateSettlements(group.members, group.expenses, minorUnits(group.currency)).filter((s) => s.to === group.meId) : [];
	const me = group.members.find((m) => m.id === group.meId);
	const names = Object.fromEntries(shownMembers(group).map((p) => [p.id, p]));
	const visible = mark === SENDING || (mark === null && !group.sync);

	useEffect(() => {
		let saved: string | null = null;
		try {
			saved = localStorage.getItem(inviteNudgeKey(group.id));
		} catch {
			/* storage unavailable: show it */
		}
		setMark(saved);
		setSent({});
	}, [group.id]);

	const remember = (value: string) => {
		setMark(value);
		try {
			localStorage.setItem(inviteNudgeKey(group.id), value);
		} catch {
			/* storage unavailable: it only lasts this visit */
		}
	};

	useEffect(() => {
		if (visible) track("invite_nudge_shown");
	}, [visible]);

	const dismiss = () => {
		track("invite_nudge_dismissed");
		remember("dismissed");
	};

	const about = `I added ${group.name} on SplitBiller`;
	const sharedName = (id: string) => group.members.find((m) => m.id === id)?.name ?? "";
	const upiFor = (amount: number) => (group.currency.code === "INR" && me?.upiId ? { id: me.upiId, amount } : undefined);

	// Shares the group (once), sends the message it builds from the link, and marks `key` sent.
	const send = async (key: string, message: (link: GroupSyncLink) => string) => {
		track("invite_nudge_sent", { was_shared: !!group.sync, to: key === GROUP ? "group" : "person" });
		if (mark !== SENDING) remember(SENDING);
		try {
			const result = await sendViaWhatsApp(message(await shareLink()));
			if (result !== "failed") setSent((prev) => ({ ...prev, [key]: result === "copied" ? "copied" : "sent" }));
		} catch (err) {
			trackError(err, { source: "invite_nudge_send" });
		}
	};

	// The group's link opens on settle up, where each picks who they are; the message uses shared names, not nicknames.
	const sendToGroup = () =>
		send(GROUP, (link) =>
			groupOweMessage(
				about,
				owed.map((s) => ({ name: sharedName(s.from), owed: formatCurrency(s.amount, group.currency) })),
				groupUrl(link, undefined, true),
				upiFor(Math.max(...owed.map((s) => s.amount)))
			)
		);

	// Their own link opens the group as them, on what they owe.
	const sendToPerson = (personId: string, amount: number) =>
		send(personId, (link) =>
			oweMessage(sharedName(personId), about, formatCurrency(amount, group.currency), groupUrl(link, personId, true), upiFor(amount))
		);

	const sendLabel = (key: string, label: string) => (sent[key] === "copied" ? "Copy again" : sent[key] ? "Send again" : label);

	if (!visible) return null;

	return (
		<section className="surface relative mb-4 p-4" aria-labelledby="invite-nudge-title">
			<h2 id="invite-nudge-title" className="pr-8 font-semibold text-ink">
				{owed.length ? "Send everyone their share" : "Bring everyone in"}
			</h2>
			<p className="mt-0.5 pr-6 text-sm text-ink-muted">
				{owed.length
					? `One message to your group chat. Everyone taps the link, picks their name and ${group.currency.code === "INR" ? "pays you by UPI" : "settles up with you"}. End-to-end encrypted.`
					: "Send the group one link. Everyone sees what they owe and adds expenses from their own phone. End-to-end encrypted."}
			</p>
			{owed.length ? (
				<>
				<button type="button" onClick={sendToGroup} className="btn-primary mt-3 w-full">
					{sent[GROUP] ? <Check className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}
					{sendLabel(GROUP, "Send to the group chat")}
				</button>
				<p className="mt-4 text-xs font-medium text-ink-muted">Or send each person their own link</p>
				<ul className="mt-1 divide-y divide-line">
					{owed.map((s) => {
						const person = names[s.from];
						const done = sent[s.from];
						return (
							<li key={s.from} className="flex items-center gap-3 py-2">
								{person && <MemberAvatar person={person} size="sm" />}
								<p className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-1 text-sm text-ink">
									<span className="min-w-0 truncate font-medium">{person?.name}</span>
									<span className="whitespace-nowrap text-ink-muted">owes you</span>
									<span className="whitespace-nowrap font-semibold tabular-nums">{formatCurrency(s.amount, group.currency)}</span>
								</p>
								<button
									type="button"
									onClick={() => sendToPerson(s.from, s.amount)}
									className={`btn-ghost shrink-0 ${done ? "" : "!text-brand-700"}`}
								>
									{done ? <Check className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}
									{sendLabel(s.from, "Send")}
								</button>
							</li>
						);
					})}
				</ul>
				</>
			) : (
				<button
					type="button"
					onClick={() => {
						track("invite_nudge_clicked");
						onInvite();
					}}
					className="btn-primary mt-3"
				>
					<Link2 className="h-4 w-4" />
					Invite with a link
				</button>
			)}
			<button type="button" onClick={dismiss} className="icon-btn absolute right-2 top-2" aria-label="Not now">
				<X className="h-4 w-4" />
			</button>
		</section>
	);
};
