"use client";

import { useEffect, useState } from "react";
import { Plus, UserRound, X } from "lucide-react";
import type { Group } from "@/types";
import { AlertsToggle } from "@/components/Group/AlertsToggle";
import { endWelcome, needsWelcome } from "@/utils/joinWelcome";
import { track } from "@/lib/analytics";

type Props = {
	group: Group;
	onAddExpense: () => void;
	onPickMe: () => void;
};

/**
 * The first thing someone sees after joining a group from a link (what they
 * owe is right above it): one tap to add an expense, and alerts so they hear
 * when others do.
 * Shown once per joined group, until they add an expense or close it.
 */
export const JoinWelcome = ({ group, onAddExpense, onPickMe }: Props) => {
	const [visible, setVisible] = useState(false);
	useEffect(() => setVisible(needsWelcome(group.id)), [group.id]);
	useEffect(() => {
		if (visible) track("join_welcome_shown", { has_me: !!group.meId });
	}, [visible]); // eslint-disable-line react-hooks/exhaustive-deps -- once per showing

	if (!visible) return null;

	const done = () => {
		endWelcome(group.id);
		setVisible(false);
	};

	return (
		<section className="surface relative mb-4 p-4" aria-labelledby="join-welcome-title">
			<h2 id="join-welcome-title" className="pr-8 font-semibold text-ink">
				You&apos;re in
			</h2>
			<p className="mt-0.5 pr-6 text-sm text-ink-muted">
				{group.meId ? "" : "Pick who you are to see what you owe. "}Add what you paid, and everyone sees it.
			</p>
			<div className="mt-3 flex flex-col gap-2 sm:flex-row">
				<button
					type="button"
					className="btn-primary flex-1"
					onClick={() => {
						track("join_welcome_add_clicked");
						done();
						onAddExpense();
					}}
				>
					<Plus className="h-4 w-4" />
					Add an expense
				</button>
				{!group.meId && (
					<button type="button" className="btn-secondary flex-1" onClick={onPickMe}>
						<UserRound className="h-4 w-4" />
						Pick who I am
					</button>
				)}
			</div>
			<div className="mt-3">
				<AlertsToggle group={group} />
			</div>
			<button
				type="button"
				onClick={() => {
					track("join_welcome_dismissed");
					done();
				}}
				className="icon-btn absolute right-2 top-2"
				aria-label="Close"
			>
				<X className="h-4 w-4" />
			</button>
		</section>
	);
};
